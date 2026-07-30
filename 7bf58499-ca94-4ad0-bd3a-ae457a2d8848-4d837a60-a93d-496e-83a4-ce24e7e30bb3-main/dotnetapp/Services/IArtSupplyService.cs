using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using dotnetapp.Data;
using dotnetapp.Models;
using dotnetapp.Services;
using dotnetapp.Models;

namespace dotnetapp.Services
{
    public interface IArtSupplyService
    {

       public Task<IEnumerable<ArtSupply>> GetAllArtSuppliesAsync();
       public Task<ArtSupply> GetArtSupplyByIdAsync(int id);

       public Task<bool> CreateArtSupplyAsync(ArtSupply artSupply);

       public Task<bool> UpdateArtSupplyAsync(ArtSupply artSupply);

       public Task<bool> DeleteArtSupplyAsync(int id);

       public Task UpdateAllStocksAsync(int amountToAdd);

       public Task UpdateStocksAsyncById(int id, int amountToAdd);


    }
}