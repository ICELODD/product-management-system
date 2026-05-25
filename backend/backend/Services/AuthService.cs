using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using backend.Data;
using backend.Models.DTOs.Auth;
using backend.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace backend.Services;

public class AuthService(ApplicationDBContext context, IConfiguration config) : IAuthService
{
    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var user = await context.Users
            .FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        return await GenerateTokensAsync(user);
    }

    public async Task<LoginResponse?> RefreshTokenAsync(string refreshToken)
    {
        var token = await context.RefreshTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.Token == refreshToken
                                   && !t.IsRevoked
                                   && t.ExpiresAt > DateTime.UtcNow);

        if (token is null) return null;

        token.IsRevoked = true;
        await context.SaveChangesAsync();

        return await GenerateTokensAsync(token.User);
    }

    public async Task RevokeRefreshTokenAsync(string refreshToken)
    {
        var token = await context.RefreshTokens
            .FirstOrDefaultAsync(t => t.Token == refreshToken);

        if (token is not null)
        {
            token.IsRevoked = true;
            await context.SaveChangesAsync();
        }
    }

    private async Task<LoginResponse> GenerateTokensAsync(User user)
    {
        var tokenValidityMins = config.GetValue<int>("JwtConfig:TokenValidityMins");
        var refreshValidityDays = config.GetValue<int>("JwtConfig:RefreshTokenValidityDays");
        var expiresAt = DateTime.UtcNow.AddMinutes(tokenValidityMins);

        var accessToken = GenerateJwtToken(user, expiresAt);
        var refreshTokenStr = GenerateRefreshToken();

        context.RefreshTokens.Add(new RefreshToken
        {
            Token = refreshTokenStr,
            UserId = user.Id,
            ExpiresAt = DateTime.UtcNow.AddDays(refreshValidityDays)
        });
        await context.SaveChangesAsync();

        return new LoginResponse
        {
            AccessToken = accessToken,
            RefreshToken = refreshTokenStr,
            Username = user.Username,
            Role = user.Role,
            ExpiresAt = expiresAt
        };
    }

    private string GenerateJwtToken(User user, DateTime expires)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["JwtConfig:Key"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Role, user.Role)
        };

        var token = new JwtSecurityToken(
            issuer: config["JwtConfig:Issuer"],
            audience: config["JwtConfig:Audience"],
            claims: claims,
            expires: expires,
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateRefreshToken()
    {
        var bytes = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(bytes);
        return Convert.ToBase64String(bytes);
    }
}
