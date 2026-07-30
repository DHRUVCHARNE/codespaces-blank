using dotnetapp.Data;
using dotnetapp.Models;
using dotnetapp.Services;
using dotnetapp.Hubs;
using AspNetCoreRateLimit;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

using System.Text;
using dotnetapp.Middleware;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddMemoryCache();

builder.Services.Configure<IpRateLimitOptions>(
    builder.Configuration.GetSection("IpRateLimiting"));

builder.Services.Configure<IpRateLimitPolicies>(
    builder.Configuration.GetSection("IpRateLimitPolicies"));

builder.Services.AddInMemoryRateLimiting();

builder.Services.AddSingleton<IRateLimitConfiguration,
    RateLimitConfiguration>();
// DI

builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<FeedbackService>();
builder.Services.AddScoped<IArtSupplyService, ArtSupplyService>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IEmailService,EmailService>();
builder.Services.AddHttpContextAccessor();

// ===========================
// Database
// ===========================

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString(
            "DefaultConnection"
        )
    ));

// ===========================
// Identity
// ===========================

builder.Services.AddIdentity<ApplicationUser, IdentityRole>(opts =>
{
    opts.Password.RequireDigit = true;
    opts.Password.RequireUppercase = true;
    opts.Password.RequiredLength = 8;
    opts.Password.RequireLowercase = true;
    opts.Password.RequiredUniqueChars = 3;
    opts.Password.RequireNonAlphanumeric = true;
    opts.User.RequireUniqueEmail = true;
    opts.SignIn.RequireConfirmedEmail=true;
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

var jwtKey = builder.Configuration["Jwt:Key"];
var keyBytes = Encoding.UTF8.GetBytes(jwtKey!);
builder.Services.AddAuthentication(opts =>
{
    opts.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    opts.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(opts =>
{
    opts.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(keyBytes)

    };
});
builder.Services.AddCors(opts =>
{
    {
        opts.AddPolicy("Frontend", policy => policy
        .WithOrigins(builder.Configuration["FrontendUrl"])
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials()
        );
    }
});
builder.Services.Configure<DataProtectionTokenProviderOptions>(opts=>{
    opts.TokenLifespan=TimeSpan.FromMinutes(int.Parse(builder.Configuration["Otp_Duration"]));
});
builder.Services.AddAuthorization();

// ===========================
// Controllers
// ===========================

builder.Services.AddControllers();

// ===========================
// SignalR
// ===========================

builder.Services.AddSignalR();

// ===========================
// Swagger
// ===========================

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc(
        "v1",
        new OpenApiInfo
        {
            Title = "dotnetapp",
            Version = "v1"
        });

    options.AddSecurityDefinition(
        "Bearer",
        new OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description = "Enter JWT Token"
        });

    options.AddSecurityRequirement(
        new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference =
                        new OpenApiReference
                        {
                            Type =
                                ReferenceType.SecurityScheme,
                            Id = "Bearer"
                        }
                },
                Array.Empty<string>()
            }
        });
});

// ===========================
// Build App
// ===========================

var app = builder.Build();

// ===========================
// Middleware Pipeline
// ===========================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("Frontend");
app.UseIpRateLimiting();

app.UseAuthentication();
app.UseMiddleware<RateLimitingMiddleware>();

app.UseAuthorization();

// ===========================
// Endpoints
// ===========================

app.MapControllers();

app.MapHub<ArtStoreTrackingHub>(
    "/artstore-tracking"
);

// ===========================
// Run
// ===========================

await app.RunAsync();