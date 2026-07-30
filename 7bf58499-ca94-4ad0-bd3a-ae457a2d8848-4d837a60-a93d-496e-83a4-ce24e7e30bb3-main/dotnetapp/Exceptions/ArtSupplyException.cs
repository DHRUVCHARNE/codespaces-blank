using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace dotnetapp.Exceptions
{
    public class ArtSupplyException : Exception
    {
        public ArtSupplyException(string m):base(m){}
    }
}