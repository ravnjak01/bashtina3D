using Bastina3D.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;

namespace Bastina3D.Application.DTOs
{
    public class SiteFilterDto
    {
        public SiteCategory[]? Categories { get; set; }
        public HistoricalPeriod[]? Periods { get; set; }   // prazno = "Svi periodi"
        public bool NationalMonumentsOnly { get; set; }
        public bool With3dModelOnly { get; set; }
    }
}
