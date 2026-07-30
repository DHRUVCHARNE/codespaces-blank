using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.Net;
using System.Net.Mail;

namespace dotnetapp.Services
{
    public class EmailService:IEmailService
    {
        private readonly IConfiguration _configuration;
        public EmailService(IConfiguration configuration){
            _configuration=configuration;
        }
        public async Task SendEmailAsync(string email,string subject,string body){
            var client = new SmtpClient(_configuration["Email:Host"]){
                Port = int.Parse(_configuration["Email:Port"]),
                Credentials=new NetworkCredential(
                    _configuration["Email:Username"],
                    _configuration["Email:Password"]
                ),
                EnableSsl=true
            };
            MailMessage message = new MailMessage();
            message.From = new MailAddress(
                _configuration["Email:SenderEmail"],
                _configuration["Email:SenderName"]
            );
            message.To.Add(email);
            message.Subject=subject;
            message.Body=body;
            message.IsBodyHtml=true;
            await client.SendMailAsync(message);
        }
    }
}