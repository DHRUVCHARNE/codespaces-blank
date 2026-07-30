using System;
using System.Threading.Tasks;
using dotnetapp.Services;
using dotnetapp.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

// added feature: Rate limit
 
namespace dotnetapp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ArtSupplyController : ControllerBase
    {
        private readonly IArtSupplyService _artSupplyService;
        private readonly ILogger<ArtSupplyController> _logger;
 
        public ArtSupplyController(
            IArtSupplyService artSupplyService,
            ILogger<ArtSupplyController> logger)
        {
            _artSupplyService = artSupplyService;
            _logger = logger;
        }
 
        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> GetAllArtSupplies()
        {
            try
            {
                var artSupplies = await _artSupplyService.GetAllArtSuppliesAsync();
                return Ok(artSupplies);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving art supplies");
 
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
 
        [Authorize]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetArtSupplyById(int id)
        {
            try
            {
                var artSupply = await _artSupplyService.GetArtSupplyByIdAsync(id);
 
                if (artSupply == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Art supply not found."
                    });
                }
 
                return Ok(artSupply);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving art supply");
 
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
 
        [Authorize(Roles = UserRoles.Admin)]
        [HttpPost]
        public async Task<IActionResult> AddArtSupply([FromBody] ArtSupply artSupply)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Invalid data"
                    });
                }
 
                await _artSupplyService.CreateArtSupplyAsync(artSupply);
 
                return CreatedAtAction(
                    nameof(GetArtSupplyById),
                    new { id = artSupply.Id },
                    new
                    {
                        success = true,
                        message = "Art supply created successfully.",
                        data = artSupply
                    });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error adding art supply");
 
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
 
        [Authorize(Roles = UserRoles.Admin)]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateArtSupply(
            int id,
            [FromBody] ArtSupply artSupply)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Invalid data"
                    });
                }
 
                artSupply.Id = id;
 
                var updated =
                    await _artSupplyService.UpdateArtSupplyAsync(artSupply);
 
                if (!updated)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Art supply not found."
                    });
                }
 
                return Ok(new
                {
                    success = true,
                    message = "Art supply updated successfully."
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating art supply");
 
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
 
        [Authorize(Roles = UserRoles.Admin)]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteArtSupply(int id)
        {
            try
            {
                var deleted =
                    await _artSupplyService.DeleteArtSupplyAsync(id);
 
                if (!deleted)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Art supply not found."
                    });
                }
 
                return Ok(new
                {
                    success = true,
                    message = "Art supply deleted successfully."
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting art supply");
 
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
 
        [Authorize(Roles = UserRoles.Admin)]
        [HttpPut("updateallstock")]
        public async Task<IActionResult> UpdateAllStock([FromQuery] int amountToAdd)
        {
            try
            {
                await _artSupplyService.UpdateAllStocksAsync(amountToAdd);
 
                return Ok(new
                {
                    success = true,
                    message = "All stock updated successfully."
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating all stock");
 
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
 
        [Authorize(Roles = UserRoles.Admin)]
        [HttpPut("updatestock/{id}")]
        public async Task<IActionResult> UpdateStock(
            int id,
            [FromQuery] int amountToAdd)
        {
            try
            {
                await _artSupplyService.UpdateStocksAsyncById(id, amountToAdd);
 
                return Ok(new
                {
                    success = true,
                    message = "Stock updated successfully."
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating stock by id");
 
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}