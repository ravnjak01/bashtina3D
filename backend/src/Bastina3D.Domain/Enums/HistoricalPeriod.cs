using System;
using System.Collections.Generic;
using System.Text;

namespace Bastina3D.Domain.Enums
{
    [Flags]
    public enum HistoricalPeriod
    {
        None = 0,
        Medieval = 1,   // Srednji vijek
        Ottoman = 2,   // Osmanski period
        AustroHungarian = 4,   // Austrougarski period
        Twentieth = 8    ,// 20. stoljeće
Prehistoric = 16, 
        Antiquity = 32,
    }
}
