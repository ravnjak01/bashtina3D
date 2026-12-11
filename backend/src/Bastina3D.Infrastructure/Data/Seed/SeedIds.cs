using System;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;

namespace Bastina3D.Infrastructure.Data.Seed
{
    public static class SeedIds
    {
        public static Guid FromKey(string key)
        {
            byte[] hash = SHA256.HashData(Encoding.UTF8.GetBytes(key));
            Span<byte> guidBytes = stackalloc byte[16];
            hash.AsSpan(0, 16).CopyTo(guidBytes);

            guidBytes[6] = (byte)((guidBytes[6] & 0x0F) | 0x50);
            guidBytes[8] = (byte)((guidBytes[8] & 0x3F) | 0x80);

            return new Guid(guidBytes);
        }
    }
}
