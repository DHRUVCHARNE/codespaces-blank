using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using dotnetapp.Data;
using dotnetapp.Models;
using dotnetapp.Exceptions;


namespace dotnetapp.Services
{
    public class ArtSupplyService:IArtSupplyService
    {
        //private field holding a reference to the database context: 
        private readonly ApplicationDbContext db;

        public ArtSupplyService(ApplicationDbContext db1)
        {
            db = db1;
        }

        public async Task<IEnumerable<ArtSupply>> GetAllArtSuppliesAsync()
        {
            return await db.ArtSupplies.ToListAsync();
        }

        public async Task<ArtSupply> GetArtSupplyByIdAsync(int id)
        {
            return await db.ArtSupplies.FindAsync(id);
        }

        public async Task<bool> CreateArtSupplyAsync(ArtSupply artSupply)
        {

            if(artSupply.Price <=0)
            {
                throw new ArtSupplyException("Price should be Non-negative");
            }
            if(artSupply.StockCount <= 0)
            {
                throw new ArtSupplyException("Stock Count should be Non-negative");
            }

            var existingSupply = await db.ArtSupplies.FirstOrDefaultAsync(a => a.Name == artSupply.Name);

                if (existingSupply != null){
    
throw new ArtSupplyException("Art supply with the same name already exists.");
    
}

            db.ArtSupplies.Add(artSupply);
            await db.SaveChangesAsync();
            return true;
        }

        public async Task<bool> UpdateArtSupplyAsync(ArtSupply artSupply)
        {

            if(artSupply.Price <=0)
            {
                throw new ArtSupplyException("Price should be Non-negative");
            }

            if(artSupply.StockCount <= 0)
            {
                throw new ArtSupplyException("StockCount should be Non-negative");
            }

            var res = await db.ArtSupplies.FindAsync(artSupply.Id);

            if (res == null)
            {
                return false;
            }

            res.Name = artSupply.Name;
            res.Description = artSupply.Description;
            res.Price = artSupply.Price;
            res.ImageUrl = artSupply.ImageUrl;
            res.StockCount = artSupply.StockCount;
            res.Category = artSupply.Category;
            res.Brand = artSupply.Brand;

            await db.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteArtSupplyAsync(int id)
        {

            var res = await db.ArtSupplies.FindAsync(id);
            if (res == null)
            {
                return false;
            }

            db.ArtSupplies.Remove(res);
            await db.SaveChangesAsync();
            return true;
        }

        public async Task UpdateAllStocksAsync(int amountToAdd)
        {
            var res = await db.ArtSupplies.ToListAsync();
            foreach (var supply in res)
            {
                supply.StockCount += amountToAdd;
            }
            await db.SaveChangesAsync();
        }

        public async Task UpdateStocksAsyncById(int id, int amountToAdd)
        {
            var res = await db.ArtSupplies.FindAsync(id);
            if(res != null)
            {
                res.StockCount += amountToAdd;
            }
            await db.SaveChangesAsync();
        }
    }
}