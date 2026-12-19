LAT="U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"
CYR="U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116"
EXT="U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F"
R={'latin':LAT,'cyrillic':CYR,'cyrillic-ext':EXT}
faces=[('Geologica','geologica',w,'normal',s) for w in (800,900) for s in ('latin','cyrillic','cyrillic-ext')]
faces+=[('Onest','onest',400,'normal',s) for s in ('latin','cyrillic','cyrillic-ext')]
faces+=[('Cormorant Garamond','cormorant-garamond',500,'italic',s) for s in ('latin','cyrillic','cyrillic-ext')]
def css():
    out=[]
    for fam,f,w,st,s in faces:
        out.append(f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{w};font-display:block;src:url('assets/fonts/{f}-{s}-{w}-{st}.woff2') format('woff2');unicode-range:{R[s]};}}")
    return "\n".join(out)
