using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace dotnetapp.Models
{
    public class ChangeEmailModel
    {
        [Required]
        [EmailAddress]
        public string OldEmail{get;set;}
        [Required]
        [EmailAddress]
        public string NewEmail{get;set;}
    }
}