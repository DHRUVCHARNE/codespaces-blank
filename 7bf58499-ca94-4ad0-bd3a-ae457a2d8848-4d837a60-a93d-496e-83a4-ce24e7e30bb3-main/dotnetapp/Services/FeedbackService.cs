using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using dotnetapp.Data;
using dotnetapp.Models;
using Microsoft.EntityFrameworkCore;

namespace dotnetapp.Services
{
    public class FeedbackService
    {
        public ApplicationDbContext db;

        // Constructor used to initialize the database context
        public FeedbackService(ApplicationDbContext db1)
        {
            db = db1;
        }

        // Retrieves all feedback records from the database
        public async Task<IEnumerable<Feedback>> GetAllFeedbacks()
        {
            return await db.Feedbacks.Include(x=>x.Order).ToListAsync();
        }

        // Retrieves feedback records for a specific user ID
        public async Task<IEnumerable<Feedback>> GetFeedbacksByUserId(int userId)
        {
            return await db.Feedbacks.Where(p => p.UserId == userId).ToListAsync();
        }

        // Adds a new feedback record to the database
        public async Task<bool> AddFeedback(Feedback obj)
        {
            var existing = await db.Feedbacks.FirstOrDefaultAsync(f=>f.OrderId==obj.OrderId);
            if(existing!=null) return false;
            await db.Feedbacks.AddAsync(obj);
            await db.SaveChangesAsync();
            return true;
        }

        // Deletes a feedback record based on the provided feedback ID
        public async Task<bool> DeleteFeedback(int id)
        {
            var res = await db.Feedbacks.FindAsync(id);

            // Returns false if the feedback record does not exist
            if (res == null)
            {
                return false;
            }

            // Removes the feedback record and saves changes
            db.Feedbacks.Remove(res);
            await db.SaveChangesAsync();

            // Returns true if deletion is successful
            return true;
        }
        public async Task<Feedback> GetFeedbackById(int feedbackId)
        {
            return await db.Feedbacks.FindAsync(feedbackId);
        }
    }
}