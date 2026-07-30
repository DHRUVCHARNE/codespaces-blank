using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using dotnetapp.Models;
using dotnetapp.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

// added feature: Rate limit

namespace dotnetapp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FeedbackController : ControllerBase
    {
        private readonly FeedbackService _feedbackService;
        private readonly IAuthService _authService;

        // Constructor used to inject FeedbackService
        public FeedbackController(FeedbackService feedbackService, IAuthService authService)
        {
            _feedbackService = feedbackService;
            _authService = authService;
        }

        // Retrieves all feedback records
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Feedback>>> GetAllFeedbacks()
        {
            try
            {
                var feedbacks = await _feedbackService.GetAllFeedbacks();
                return Ok(feedbacks);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // Retrieves feedbacks for the specified user ID
        [HttpGet("{userId}")]
        public async Task<ActionResult<IEnumerable<Feedback>>> GetFeedbacksByUserId(int userId)
        {
            try
            {
                var feedbacks = await _feedbackService.GetFeedbacksByUserId(userId);
                return Ok(feedbacks);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // Adds a new feedback record
        [HttpPost]
        [Authorize]
        public async Task<ActionResult> AddFeedback([FromBody] Feedback feedback)
        {
            try
            {
                int? uid = await _authService.GetUserIdByJwt();
                
                if (uid == null || uid != feedback.UserId)
                {
                    return Unauthorized();
                }
                var result = await _feedbackService.AddFeedback(feedback);

                if (result)
                {
                    return Ok(new{
                        success=true,
                        message="Feedback added successfully"
                    });
                }

                return BadRequest();
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // Deletes a feedback record using feedback ID
        [HttpDelete("{feedbackId}")]
        [Authorize]
        public async Task<ActionResult> DeleteFeedback(int feedbackId)
        {
            try
            {
                int? uid = await _authService.GetUserIdByJwt();

                if (uid == null)
                {
                    return Unauthorized();
                }

                var feedback = await _feedbackService.GetFeedbackById(feedbackId);

                if (feedback == null)
                {
                    return NotFound("Cannot find any feedback");
                }

                if (uid != feedback.UserId)
                {
                    return Unauthorized();
                }

                var result = await _feedbackService.DeleteFeedback(feedbackId);

                if (!result)
                {
                    return NotFound("Cannot find any feedback");
                }

                return Ok(new {
                    success=true,
                    message="Feedback deleted successfully"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}

