# Design contrast evidence

Calculated from src/styles/tokens.css using WCAG sRGB relative luminance; ratios are symmetric. This is a conservative cross-product of all authored text/control colors and all solid surfaces, including unused combinations.

| Foreground / purpose | paper #f8f6ef | surface #fffdf8 | mist #e6ede7 | sun #f2dfac |
| --- | ---: | ---: | ---: | ---: |
| ink `#263b34` | 11.05:1 | 11.75:1 | 10.03:1 | 9.06:1 |
| muted `#506158` | 6.08:1 | 6.47:1 | 5.52:1 | 4.99:1 |
| primary `#194f43` | 8.67:1 | 9.22:1 | 7.87:1 | 7.11:1 |
| primary-strong `#103d33` | 11.18:1 | 11.89:1 | 10.15:1 | 9.17:1 |
| border `#6c7d70` | 4.04:1 | 4.30:1 | 3.67:1 | 3.31:1 |
| error `#813d25` | 7.39:1 | 7.86:1 | 6.71:1 | 6.06:1 |

Primary buttons and hero links: surface on primary **9.22:1**, hover/active surface on primary-strong **11.89:1**. Focus: primary against every light surface **7.11:1 or higher**, with 3px outline and 4px offset. Error text/borders: error on paper/surface **7.39:1 / 7.86:1**. Caption text has an opaque surface: muted on surface **6.47:1**. Checkbox accent uses primary; native checkmarks and unchecked outlines remain browser-rendered and require QA.

The low-contrast rule token is used only for decorative separators/texture, never text, control boundaries or status. Transparent colors inherit their listed solid surface. Forced-colors mode uses the user's system palette. Browser computed styles, native controls, focus visibility and full WCAG conformance are not established by this table.
