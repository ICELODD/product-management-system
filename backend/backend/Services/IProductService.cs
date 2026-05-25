using backend.Models.DTOs.Common;
using backend.Models.DTOs.Product;

namespace backend.Services;

public interface IProductService
{
    Task<PagedResult<ProductListItemDto>> GetPagedAsync(ProductQueryParams queryParams);
    Task<ProductDto?> GetByIdAsync(int id);
    Task<ProductDto> CreateAsync(CreateProductDto dto);
    Task<ProductDto?> UpdateAsync(int id, UpdateProductDto dto);
    Task<bool> DeleteAsync(int id);
    Task<string?> UploadImageAsync(int id, IFormFile file);
}
