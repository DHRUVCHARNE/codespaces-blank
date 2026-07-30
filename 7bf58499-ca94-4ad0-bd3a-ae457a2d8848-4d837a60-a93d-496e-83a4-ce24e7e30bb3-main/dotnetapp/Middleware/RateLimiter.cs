using System.Collections.Concurrent;
using System.Security.Claims;

namespace dotnetapp.Middleware
{
    public class RateLimitingMiddleware
    {
        private readonly RequestDelegate _next;

        private static readonly ConcurrentDictionary<string, RateLimitInfo>
            IpRequests = new();

        private static readonly ConcurrentDictionary<string, RateLimitInfo>
            UserRequests = new();

        public RateLimitingMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            var now = DateTime.UtcNow;

            string ip =
                context.Connection.RemoteIpAddress?.ToString()
                ?? "UnknownIP";

            int ipLimit = GetIpLimit(context);

            if (!CheckLimit(IpRequests, ip, ipLimit, now))
            {
                context.Response.StatusCode = 429;

                await context.Response.WriteAsJsonAsync(new
                {
                    Message = "IP rate limit exceeded."
                });

                return;
            }

            if (context.User.Identity?.IsAuthenticated == true)
            {
                string userId =
                    context.User.FindFirst(
                        ClaimTypes.NameIdentifier)?.Value
                    ?? "UnknownUser";

                int userLimit = GetUserLimit(context);

                if (!CheckLimit(
                    UserRequests,
                    userId,
                    userLimit,
                    now))
                {
                    context.Response.StatusCode = 429;

                    await context.Response.WriteAsJsonAsync(new
                    {
                        Message = "User rate limit exceeded."
                    });

                    return;
                }
            }

            CleanupExpiredEntries(now);

            await _next(context);
        }

        private bool CheckLimit(
            ConcurrentDictionary<string, RateLimitInfo> store,
            string key,
            int limit,
            DateTime now)
        {
            var current = store.GetOrAdd(
                key,
                new RateLimitInfo
                {
                    Count = 0,
                    WindowStart = now
                });

            if (now - current.WindowStart >
                TimeSpan.FromMinutes(1))
            {
                current = new RateLimitInfo
                {
                    Count = 0,
                    WindowStart = now
                };
            }

            if (current.Count >= limit)
            {
                return false;
            }

            current.Count++;

            store.AddOrUpdate(
                key,
                current,
                (_, _) => current);

            return true;
        }

        private int GetIpLimit(HttpContext context)
        {
            string path =
                context.Request.Path.ToString().ToLower();

            if (path.Contains("/api/auth/login"))
                return 5;

            if (path.Contains("/api/auth/register"))
                return 3;

            if (path.Contains("/api/auth/forgotpassword"))
                return 3;

            return 200;
        }

        private int GetUserLimit(HttpContext context)
        {
            string path =
                context.Request.Path.ToString().ToLower();

            if (path.Contains("/api/order")
                && context.Request.Method == "POST")
            {
                return 10;
            }

            return 100;
        }

        private void CleanupExpiredEntries(DateTime now)
        {
            var expiry = TimeSpan.FromMinutes(2);

            foreach (var item in IpRequests)
            {
                if (now - item.Value.WindowStart > expiry)
                {
                    IpRequests.TryRemove(item.Key, out _);
                }
            }

            foreach (var item in UserRequests)
            {
                if (now - item.Value.WindowStart > expiry)
                {
                    UserRequests.TryRemove(item.Key, out _);
                }
            }
        }
    }

    public class RateLimitInfo
    {
        public int Count { get; set; }

        public DateTime WindowStart { get; set; }
    }
}