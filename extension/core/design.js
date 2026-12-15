(function () {
    'use strict';

    const tm = window.__tm ??= {};
    const STYLE_ID = 'tm-design-system-style';
    if (tm.design) return;

    /*
     * Copyright (c) 2015-present Strapi Solutions SAS
     * 
     * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
     * 
     * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
     * 
     * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
     */
    /*
     * ISC License
     *
     * Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.
     *
     * Permission to use, copy, modify, and/or distribute this software for any
     * purpose with or without fee is hereby granted, provided that the above
     * copyright notice and this permission notice appear in all copies.
     *
     * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
     * WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
     * MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
     * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
     * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
     * ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
     * OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
     */
    /*
     * MIT License
     *
     * Copyright (c) 2023 Phosphor Icons
     *
     * Permission is hereby granted, free of charge, to any person obtaining a copy
     * of this software and associated documentation files (the "Software"), to deal
     * in the Software without restriction, including without limitation the rights
     * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
     * copies of the Software, and to permit persons to whom the Software is
     * furnished to do so, subject to the following conditions:
     *
     * The above copyright notice and this permission notice shall be included in all
     * copies or substantial portions of the Software.
     *
     * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
     * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
     * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
     * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
     * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
     * SOFTWARE.
     */
    /*
     * MIT License
     *
     * Copyright (c) Tailwind Labs, Inc.
     *
     * Permission is hereby granted, free of charge, to any person obtaining a copy
     * of this software and associated documentation files (the "Software"), to deal
     * in the Software without restriction, including without limitation the rights
     * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
     * copies of the Software, and to permit persons to whom the Software is
     * furnished to do so, subject to the following conditions:
     *
     * The above copyright notice and this permission notice shall be included in all
     * copies or substantial portions of the Software.
     *
     * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
     * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
     * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
     * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
     * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
     * SOFTWARE.
     */
    const ICONS = Object.freeze({
        OutlineHome: "<path d=\"M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z\"/><path d=\"m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z\"/>",
        OutlineContentManager: "<path fill-rule=\"evenodd\" d=\"M3 6a3 3 0 0 1 3-3h2.25a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Zm9.75 0a3 3 0 0 1 3-3H18a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3h-2.25a3 3 0 0 1-3-3V6ZM3 15.75a3 3 0 0 1 3-3h2.25a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2.25Zm9.75 0a3 3 0 0 1 3-3H18a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3h-2.25a3 3 0 0 1-3-3v-2.25Z\" clip-rule=\"evenodd\"/>",
        OutlineMediaLibrary: "<path fill-rule=\"evenodd\" d=\"M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.97.97a.75.75 0 1 1-1.06 1.06l-5.16-5.159a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z\" clip-rule=\"evenodd\"/>",
        OutlineRefresh: "<path fill-rule=\"evenodd\" d=\"M4.755 10.059a7.5 7.5 0 0 1 12.548-3.364l1.903 1.903h-3.183a.75.75 0 1 0 0 1.5h4.992a.75.75 0 0 0 .75-.75V4.356a.75.75 0 0 0-1.5 0v3.18l-1.9-1.9A9 9 0 0 0 3.306 9.67a.75.75 0 1 0 1.45.388Zm15.408 3.352a.75.75 0 0 0-.919.53 7.5 7.5 0 0 1-12.548 3.364l-1.902-1.903h3.183a.75.75 0 0 0 0-1.5H2.984a.75.75 0 0 0-.75.75v4.992a.75.75 0 0 0 1.5 0v-3.18l1.9 1.9a9 9 0 0 0 15.059-4.035.75.75 0 0 0-.53-.918Z\" clip-rule=\"evenodd\"/>",
        Archive: "<path d=\"M3.375 3C2.339 3 1.5 3.84 1.5 4.875v.75c0 1.036.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875v-.75C22.5 3.839 21.66 3 20.625 3H3.375Z\"/><path fill-rule=\"evenodd\" d=\"m3.087 9 .54 9.176A3 3 0 0 0 6.62 21h10.757a3 3 0 0 0 2.995-2.824L20.913 9H3.087Zm6.163 3.75A.75.75 0 0 1 10 12h4a.75.75 0 0 1 0 1.5h-4a.75.75 0 0 1-.75-.75Z\" clip-rule=\"evenodd\"/>",
        Stack: "<path d=\"M11.644 1.59a.75.75 0 0 1 .712 0l9.75 5.25a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.712 0l-9.75-5.25a.75.75 0 0 1 0-1.32l9.75-5.25Z\"/><path d=\"m3.265 10.602 7.668 4.129a2.25 2.25 0 0 0 2.134 0l7.668-4.13 1.37.739a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.71 0l-9.75-5.25a.75.75 0 0 1 0-1.32l1.37-.738Z\"/><path d=\"m10.933 19.231-7.668-4.13-1.37.739a.75.75 0 0 0 0 1.32l9.75 5.25c.221.12.489.12.71 0l9.75-5.25a.75.75 0 0 0 0-1.32l-1.37-.738-7.668 4.13a2.25 2.25 0 0 1-2.134-.001Z\"/>",
        Folder: "<path d=\"M19.5 21a3 3 0 0 0 3-3v-4.5a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h15ZM1.5 10.146V6a3 3 0 0 1 3-3h5.379a2.25 2.25 0 0 1 1.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 0 1 3 3v1.146A4.483 4.483 0 0 0 19.5 9h-15a4.483 4.483 0 0 0-3 1.146Z\"/>",
        PriceTag: "<path fill-rule=\"evenodd\" d=\"M5.25 2.25a3 3 0 0 0-3 3v4.318a3 3 0 0 0 .879 2.121l9.58 9.581c.92.92 2.39 1.186 3.548.428a18.849 18.849 0 0 0 5.441-5.44c.758-1.16.492-2.629-.428-3.548l-9.58-9.581a3 3 0 0 0-2.122-.879H5.25ZM6.375 7.5a1.125 1.125 0 1 0 0-2.25 1.125 1.125 0 0 0 0 2.25Z\" clip-rule=\"evenodd\"/>",
        File: "<path fill-rule=\"evenodd\" d=\"M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM7.5 15a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 15Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H8.25Z\" clip-rule=\"evenodd\"/><path d=\"M12.971 1.816A5.23 5.23 0 0 1 14.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 0 1 3.434 1.279 9.768 9.768 0 0 0-6.963-6.963Z\"/>",
        PinMap: "<path fill-rule=\"evenodd\" d=\"m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z\" clip-rule=\"evenodd\"/>",
        Store: "<path d=\"M5.223 2.25c-.497 0-.974.198-1.325.55l-1.3 1.298A3.75 3.75 0 0 0 7.5 9.75c.627.47 1.406.75 2.25.75.844 0 1.624-.28 2.25-.75.626.47 1.406.75 2.25.75.844 0 1.623-.28 2.25-.75a3.75 3.75 0 0 0 4.902-5.652l-1.3-1.299a1.875 1.875 0 0 0-1.325-.549H5.223Z\"/><path fill-rule=\"evenodd\" d=\"M3 20.25v-8.755c1.42.674 3.08.673 4.5 0A5.234 5.234 0 0 0 9.75 12c.804 0 1.568-.182 2.25-.506a5.234 5.234 0 0 0 2.25.506c.804 0 1.567-.182 2.25-.506 1.42.674 3.08.675 4.5.001v8.755h.75a.75.75 0 0 1 0 1.5H2.25a.75.75 0 0 1 0-1.5H3Zm3-6a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-.75.75h-3a.75.75 0 0 1-.75-.75v-3Zm8.25-.75a.75.75 0 0 0-.75.75v5.25c0 .414.336.75.75.75h3a.75.75 0 0 0 .75-.75v-5.25a.75.75 0 0 0-.75-.75h-3Z\" clip-rule=\"evenodd\"/>",
        Car: "<path d=\"M3.375 4.5C2.339 4.5 1.5 5.34 1.5 6.375V13.5h12V6.375c0-1.036-.84-1.875-1.875-1.875h-8.25ZM13.5 15h-12v2.625c0 1.035.84 1.875 1.875 1.875h.375a3 3 0 1 1 6 0h3a.75.75 0 0 0 .75-.75V15Z\"/><path d=\"M8.25 19.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0ZM15.75 6.75a.75.75 0 0 0-.75.75v11.25c0 .087.015.17.042.248a3 3 0 0 1 5.958.464c.853-.175 1.522-.935 1.464-1.883a18.659 18.659 0 0 0-3.732-10.104 1.837 1.837 0 0 0-1.47-.725H15.75Z\"/><path d=\"M19.5 19.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0Z\"/>",
        List: "<path fill-rule=\"evenodd\" d=\"M2.625 6.75a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Zm4.875 0A.75.75 0 0 1 8.25 6h12a.75.75 0 0 1 0 1.5h-12a.75.75 0 0 1-.75-.75ZM2.625 12a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0ZM7.5 12a.75.75 0 0 1 .75-.75h12a.75.75 0 0 1 0 1.5h-12A.75.75 0 0 1 7.5 12Zm-4.875 5.25a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Zm4.875 0a.75.75 0 0 1 .75-.75h12a.75.75 0 0 1 0 1.5h-12a.75.75 0 0 1-.75-.75Z\" clip-rule=\"evenodd\"/>",
        Gift: "<path d=\"M9.375 3a1.875 1.875 0 0 0 0 3.75h1.875v4.5H3.375A1.875 1.875 0 0 1 1.5 9.375v-.75c0-1.036.84-1.875 1.875-1.875h3.193A3.375 3.375 0 0 1 12 2.753a3.375 3.375 0 0 1 5.432 3.997h3.943c1.035 0 1.875.84 1.875 1.875v.75c0 1.036-.84 1.875-1.875 1.875H12.75v-4.5h1.875a1.875 1.875 0 1 0-1.875-1.875V6.75h-1.5V4.875C11.25 3.839 10.41 3 9.375 3ZM11.25 12.75H3v6.75a2.25 2.25 0 0 0 2.25 2.25h6v-9ZM12.75 12.75v9h6.75a2.25 2.25 0 0 0 2.25-2.25v-6.75h-9Z\"/>",
        Headphones: "<path fill-rule=\"evenodd\" d=\"M19.449 8.448 16.388 11a4.52 4.52 0 0 1 0 2.002l3.061 2.55a8.275 8.275 0 0 0 0-7.103ZM15.552 19.45 13 16.388a4.52 4.52 0 0 1-2.002 0l-2.55 3.061a8.275 8.275 0 0 0 7.103 0ZM4.55 15.552 7.612 13a4.52 4.52 0 0 1 0-2.002L4.551 8.45a8.275 8.275 0 0 0 0 7.103ZM8.448 4.55 11 7.612a4.52 4.52 0 0 1 2.002 0l2.55-3.061a8.275 8.275 0 0 0-7.103 0Zm8.657-.86a9.776 9.776 0 0 1 1.79 1.415 9.776 9.776 0 0 1 1.414 1.788 9.764 9.764 0 0 1 0 10.211 9.777 9.777 0 0 1-1.415 1.79 9.777 9.777 0 0 1-1.788 1.414 9.764 9.764 0 0 1-10.212 0 9.776 9.776 0 0 1-1.788-1.415 9.776 9.776 0 0 1-1.415-1.788 9.764 9.764 0 0 1 0-10.212 9.774 9.774 0 0 1 1.415-1.788A9.774 9.774 0 0 1 6.894 3.69a9.764 9.764 0 0 1 10.211 0ZM14.121 9.88a2.985 2.985 0 0 0-1.11-.704 3.015 3.015 0 0 0-2.022 0 2.985 2.985 0 0 0-1.11.704c-.326.325-.56.705-.704 1.11a3.015 3.015 0 0 0 0 2.022c.144.405.378.785.704 1.11.325.326.705.56 1.11.704.652.233 1.37.233 2.022 0a2.985 2.985 0 0 0 1.11-.704c.326-.325.56-.705.704-1.11a3.016 3.016 0 0 0 0-2.022 2.985 2.985 0 0 0-.704-1.11Z\" clip-rule=\"evenodd\"/>",
        Discuss: "<path d=\"M4.913 2.658c2.075-.27 4.19-.408 6.337-.408 2.147 0 4.262.139 6.337.408 1.922.25 3.291 1.861 3.405 3.727a4.403 4.403 0 0 0-1.032-.211 50.89 50.89 0 0 0-8.42 0c-2.358.196-4.04 2.19-4.04 4.434v4.286a4.47 4.47 0 0 0 2.433 3.984L7.28 21.53A.75.75 0 0 1 6 21v-4.03a48.527 48.527 0 0 1-1.087-.128C2.905 16.58 1.5 14.833 1.5 12.862V6.638c0-1.97 1.405-3.718 3.413-3.979Z\"/><path d=\"M15.75 7.5c-1.376 0-2.739.057-4.086.169C10.124 7.797 9 9.103 9 10.609v4.285c0 1.507 1.128 2.814 2.67 2.94 1.243.102 2.5.157 3.768.165l2.782 2.781a.75.75 0 0 0 1.28-.53v-2.39l.33-.026c1.542-.125 2.67-1.433 2.67-2.94v-4.286c0-1.505-1.125-2.811-2.664-2.94A49.392 49.392 0 0 0 15.75 7.5Z\"/>",
        Message: "<path fill-rule=\"evenodd\" d=\"M4.848 2.771A49.144 49.144 0 0 1 12 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 0 1-3.476.383.39.39 0 0 0-.297.17l-2.755 4.133a.75.75 0 0 1-1.248 0l-2.755-4.133a.39.39 0 0 0-.297-.17 48.9 48.9 0 0 1-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97ZM6.75 8.25a.75.75 0 0 1 .75-.75h9a.75.75 0 0 1 0 1.5h-9a.75.75 0 0 1-.75-.75Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H7.5Z\" clip-rule=\"evenodd\"/>",
        Bell: "<path fill-rule=\"evenodd\" d=\"M5.25 9a6.75 6.75 0 0 1 13.5 0v.75c0 2.123.8 4.057 2.118 5.52a.75.75 0 0 1-.297 1.206c-1.544.57-3.16.99-4.831 1.243a3.75 3.75 0 1 1-7.48 0 24.585 24.585 0 0 1-4.831-1.244.75.75 0 0 1-.298-1.205A8.217 8.217 0 0 0 5.25 9.75V9Zm4.502 8.9a2.25 2.25 0 1 0 4.496 0 25.057 25.057 0 0 1-4.496 0Z\" clip-rule=\"evenodd\"/>",
        User: "<path fill-rule=\"evenodd\" d=\"M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z\" clip-rule=\"evenodd\"/>",
        Clock: "<path fill-rule=\"evenodd\" d=\"M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z\" clip-rule=\"evenodd\"/>",
        Plant: "<path fill-rule=\"evenodd\" d=\"M10.5 3.798v5.02a3 3 0 0 1-.879 2.121l-2.377 2.377a9.845 9.845 0 0 1 5.091 1.013 8.315 8.315 0 0 0 5.713.636l.285-.071-3.954-3.955a3 3 0 0 1-.879-2.121v-5.02a23.614 23.614 0 0 0-3 0Zm4.5.138a.75.75 0 0 0 .093-1.495A24.837 24.837 0 0 0 12 2.25a25.048 25.048 0 0 0-3.093.191A.75.75 0 0 0 9 3.936v4.882a1.5 1.5 0 0 1-.44 1.06l-6.293 6.294c-1.62 1.621-.903 4.475 1.471 4.88 2.686.46 5.447.698 8.262.698 2.816 0 5.576-.239 8.262-.697 2.373-.406 3.092-3.26 1.47-4.881L15.44 9.879A1.5 1.5 0 0 1 15 8.818V3.936Z\" clip-rule=\"evenodd\"/>",
        Palette: "<path fill-rule=\"evenodd\" d=\"M2.25 4.125c0-1.036.84-1.875 1.875-1.875h5.25c1.036 0 1.875.84 1.875 1.875V17.25a4.5 4.5 0 1 1-9 0V4.125Zm4.5 14.25a1.125 1.125 0 1 0 0-2.25 1.125 1.125 0 0 0 0 2.25Z\" clip-rule=\"evenodd\"/><path d=\"M10.719 21.75h9.156c1.036 0 1.875-.84 1.875-1.875v-5.25c0-1.036-.84-1.875-1.875-1.875h-.14l-8.742 8.743c-.09.089-.18.175-.274.257ZM12.738 17.625l6.474-6.474a1.875 1.875 0 0 0 0-2.651L15.5 4.787a1.875 1.875 0 0 0-2.651 0l-.1.099V17.25c0 .126-.003.251-.01.375Z\"/>",
        Sparkle: "<path fill-rule=\"evenodd\" d=\"M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z\" clip-rule=\"evenodd\"/>",
        ChartPie: "<path fill-rule=\"evenodd\" d=\"M2.25 13.5a8.25 8.25 0 0 1 8.25-8.25.75.75 0 0 1 .75.75v6.75H18a.75.75 0 0 1 .75.75 8.25 8.25 0 0 1-16.5 0Z\" clip-rule=\"evenodd\"/><path fill-rule=\"evenodd\" d=\"M12.75 3a.75.75 0 0 1 .75-.75 8.25 8.25 0 0 1 8.25 8.25.75.75 0 0 1-.75.75h-7.5a.75.75 0 0 1-.75-.75V3Z\" clip-rule=\"evenodd\"/>",
        Magic: "<path fill-rule=\"evenodd\" d=\"M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z\" clip-rule=\"evenodd\"/>",
        GridFour: "<path fill-rule=\"evenodd\" d=\"M1.5 7.125c0-1.036.84-1.875 1.875-1.875h6c1.036 0 1.875.84 1.875 1.875v3.75c0 1.036-.84 1.875-1.875 1.875h-6A1.875 1.875 0 0 1 1.5 10.875v-3.75Zm12 1.5c0-1.036.84-1.875 1.875-1.875h5.25c1.035 0 1.875.84 1.875 1.875v8.25c0 1.035-.84 1.875-1.875 1.875h-5.25a1.875 1.875 0 0 1-1.875-1.875v-8.25ZM3 16.125c0-1.036.84-1.875 1.875-1.875h5.25c1.036 0 1.875.84 1.875 1.875v2.25c0 1.035-.84 1.875-1.875 1.875h-5.25A1.875 1.875 0 0 1 3 18.375v-2.25Z\" clip-rule=\"evenodd\"/>",
        ChartCircle: "<path fill-rule=\"evenodd\" d=\"M16.098 2.598a3.75 3.75 0 1 1 3.622 6.275l-1.72.46V12a.75.75 0 0 1-.22.53l-.75.75a.75.75 0 0 1-1.06 0l-.97-.97-7.94 7.94a2.56 2.56 0 0 1-1.81.75 1.06 1.06 0 0 0-.75.31l-.97.97a.75.75 0 0 1-1.06 0l-.75-.75a.75.75 0 0 1 0-1.06l.97-.97a1.06 1.06 0 0 0 .31-.75c0-.68.27-1.33.75-1.81L11.69 9l-.97-.97a.75.75 0 0 1 0-1.06l.75-.75A.75.75 0 0 1 12 6h2.666l.461-1.72c.165-.617.49-1.2.971-1.682Zm-3.348 7.463L4.81 18a1.06 1.06 0 0 0-.31.75c0 .318-.06.63-.172.922a2.56 2.56 0 0 1 .922-.172c.281 0 .551-.112.75-.31l7.94-7.94-1.19-1.19Z\" clip-rule=\"evenodd\"/>",
        Earth: "<path fill-rule=\"evenodd\" d=\"M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM8.547 4.505a8.25 8.25 0 1 0 11.672 8.214l-.46-.46a2.252 2.252 0 0 1-.422-.586l-1.08-2.16a.414.414 0 0 0-.663-.107.827.827 0 0 1-.812.21l-1.273-.363a.89.89 0 0 0-.738 1.595l.587.39c.59.395.674 1.23.172 1.732l-.2.2c-.211.212-.33.498-.33.796v.41c0 .409-.11.809-.32 1.158l-1.315 2.191a2.11 2.11 0 0 1-1.81 1.025 1.055 1.055 0 0 1-1.055-1.055v-1.172c0-.92-.56-1.747-1.414-2.089l-.654-.261a2.25 2.25 0 0 1-1.384-2.46l.007-.042a2.25 2.25 0 0 1 .29-.787l.09-.15a2.25 2.25 0 0 1 2.37-1.048l1.178.236a1.125 1.125 0 0 0 1.302-.795l.208-.73a1.125 1.125 0 0 0-.578-1.315l-.665-.332-.091.091a2.25 2.25 0 0 1-1.591.659h-.18c-.249 0-.487.1-.662.274a.931.931 0 0 1-1.458-1.137l1.279-2.132Z\" clip-rule=\"evenodd\"/>",
        Typhoon: "<path fill-rule=\"evenodd\" d=\"M8.128 9.155a3.751 3.751 0 1 1 .713-1.321l1.136.656a.75.75 0 0 1 .222 1.104l-.006.007a.75.75 0 0 1-1.032.157 1.421 1.421 0 0 0-.113-.072l-.92-.531Zm-4.827-3.53a2.25 2.25 0 0 1 3.994 2.063.756.756 0 0 0-.122.23 2.25 2.25 0 0 1-3.872-2.293ZM13.348 8.272a5.073 5.073 0 0 0-3.428 3.57 5.08 5.08 0 0 0-.165 1.202 1.415 1.415 0 0 1-.707 1.201l-.96.554a3.751 3.751 0 1 0 .734 1.309l13.729-7.926a.75.75 0 0 0-.181-1.374l-.803-.215a5.25 5.25 0 0 0-2.894.05l-5.325 1.629Zm-9.223 7.03a2.25 2.25 0 1 0 2.25 3.897 2.25 2.25 0 0 0-2.25-3.897ZM12 12.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z\" clip-rule=\"evenodd\"/><path d=\"M16.372 12.615a.75.75 0 0 1 .75 0l5.43 3.135a.75.75 0 0 1-.182 1.374l-.802.215a5.25 5.25 0 0 1-2.894-.051l-5.147-1.574a.75.75 0 0 1-.156-1.367l3-1.732Z\"/>",
        PuzzlePiece: "<path d=\"M11.25 5.337c0-.355-.186-.676-.401-.959a1.647 1.647 0 0 1-.349-1.003c0-1.036 1.007-1.875 2.25-1.875S15 2.34 15 3.375c0 .369-.128.713-.349 1.003-.215.283-.401.604-.401.959 0 .332.278.598.61.578 1.91-.114 3.79-.342 5.632-.676a.75.75 0 0 1 .878.645 49.17 49.17 0 0 1 .376 5.452.657.657 0 0 1-.66.664c-.354 0-.675-.186-.958-.401a1.647 1.647 0 0 0-1.003-.349c-1.035 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401.31 0 .557.262.534.571a48.774 48.774 0 0 1-.595 4.845.75.75 0 0 1-.61.61c-1.82.317-3.673.533-5.555.642a.58.58 0 0 1-.611-.581c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.035-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959a.641.641 0 0 1-.658.643 49.118 49.118 0 0 1-4.708-.36.75.75 0 0 1-.645-.878c.293-1.614.504-3.257.629-4.924A.53.53 0 0 0 5.337 15c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.036 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.369 0 .713.128 1.003.349.283.215.604.401.959.401a.656.656 0 0 0 .659-.663 47.703 47.703 0 0 0-.31-4.82.75.75 0 0 1 .83-.832c1.343.155 2.703.254 4.077.294a.64.64 0 0 0 .657-.642Z\"/>",
        SlidersHorizontal: "<path d=\"M18.75 12.75h1.5a.75.75 0 0 0 0-1.5h-1.5a.75.75 0 0 0 0 1.5ZM12 6a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 12 6ZM12 18a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 12 18ZM3.75 6.75h1.5a.75.75 0 1 0 0-1.5h-1.5a.75.75 0 0 0 0 1.5ZM5.25 18.75h-1.5a.75.75 0 0 1 0-1.5h1.5a.75.75 0 0 1 0 1.5ZM3 12a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 3 12ZM9 3.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM12.75 12a2.25 2.25 0 1 1 4.5 0 2.25 2.25 0 0 1-4.5 0ZM9 15.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z\"/>",
        House: "<path d=\"M19.006 3.705a.75.75 0 1 0-.512-1.41L6 6.838V3a.75.75 0 0 0-.75-.75h-1.5A.75.75 0 0 0 3 3v4.93l-1.006.365a.75.75 0 0 0 .512 1.41l16.5-6Z\"/><path fill-rule=\"evenodd\" d=\"M3.019 11.114 18 5.667v3.421l4.006 1.457a.75.75 0 1 1-.512 1.41l-.494-.18v8.475h.75a.75.75 0 0 1 0 1.5H2.25a.75.75 0 0 1 0-1.5H3v-9.129l.019-.007ZM18 20.25v-9.566l1.5.546v9.02H18Zm-9-6a.75.75 0 0 0-.75.75v4.5c0 .414.336.75.75.75h3a.75.75 0 0 0 .75-.75V15a.75.75 0 0 0-.75-.75H9Z\" clip-rule=\"evenodd\"/>",
        Globe: "<path d=\"M21.721 12.752a9.711 9.711 0 0 0-.945-5.003 12.754 12.754 0 0 1-4.339 2.708 18.991 18.991 0 0 1-.214 4.772 17.165 17.165 0 0 0 5.498-2.477ZM14.634 15.55a17.324 17.324 0 0 0 .332-4.647c-.952.227-1.945.347-2.966.347-1.021 0-2.014-.12-2.966-.347a17.515 17.515 0 0 0 .332 4.647 17.385 17.385 0 0 0 5.268 0ZM9.772 17.119a18.963 18.963 0 0 0 4.456 0A17.182 17.182 0 0 1 12 21.724a17.18 17.18 0 0 1-2.228-4.605ZM7.777 15.23a18.87 18.87 0 0 1-.214-4.774 12.753 12.753 0 0 1-4.34-2.708 9.711 9.711 0 0 0-.944 5.004 17.165 17.165 0 0 0 5.498 2.477ZM21.356 14.752a9.765 9.765 0 0 1-7.478 6.817 18.64 18.64 0 0 0 1.988-4.718 18.627 18.627 0 0 0 5.49-2.098ZM2.644 14.752c1.682.971 3.53 1.688 5.49 2.099a18.64 18.64 0 0 0 1.988 4.718 9.765 9.765 0 0 1-7.478-6.816ZM13.878 2.43a9.755 9.755 0 0 1 6.116 3.986 11.267 11.267 0 0 1-3.746 2.504 18.63 18.63 0 0 0-2.37-6.49ZM12 2.276a17.152 17.152 0 0 1 2.805 7.121c-.897.23-1.837.353-2.805.353-.968 0-1.908-.122-2.805-.353A17.151 17.151 0 0 1 12 2.276ZM10.122 2.43a18.629 18.629 0 0 0-2.37 6.49 11.266 11.266 0 0 1-3.746-2.504 9.754 9.754 0 0 1 6.116-3.985Z\"/>",
        ChevronDown: "<path fill-rule=\"evenodd\" d=\"M12.53 16.28a.75.75 0 0 1-1.06 0l-7.5-7.5a.75.75 0 0 1 1.06-1.06L12 14.69l6.97-6.97a.75.75 0 1 1 1.06 1.06l-7.5 7.5Z\" clip-rule=\"evenodd\"/>",
        Book: "<path d=\"M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 1 .707A8.237 8.237 0 0 1 6 18.75c1.995 0 3.823.707 5.25 1.886V4.533ZM12.75 20.636A8.214 8.214 0 0 1 18 18.75c.966 0 1.89.166 2.75.47a.75.75 0 0 0 1-.708V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 18 3a9.707 9.707 0 0 0-5.25 1.533v16.103Z\"/>",
        Phone: "<path d=\"M10.5 18.75a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3Z\"/><path fill-rule=\"evenodd\" d=\"M8.625.75A3.375 3.375 0 0 0 5.25 4.125v15.75a3.375 3.375 0 0 0 3.375 3.375h6.75a3.375 3.375 0 0 0 3.375-3.375V4.125A3.375 3.375 0 0 0 15.375.75h-6.75ZM7.5 4.125C7.5 3.504 8.004 3 8.625 3H9.75v.375c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125-.504 1.125-1.125V3h1.125c.621 0 1.125.504 1.125 1.125v15.75c0 .621-.504 1.125-1.125 1.125h-6.75A1.125 1.125 0 0 1 7.5 19.875V4.125Z\" clip-rule=\"evenodd\"/>",
        ArrowClockwise: "<path fill-rule=\"evenodd\" d=\"M4.755 10.059a7.5 7.5 0 0 1 12.548-3.364l1.903 1.903h-3.183a.75.75 0 1 0 0 1.5h4.992a.75.75 0 0 0 .75-.75V4.356a.75.75 0 0 0-1.5 0v3.18l-1.9-1.9A9 9 0 0 0 3.306 9.67a.75.75 0 1 0 1.45.388Zm15.408 3.352a.75.75 0 0 0-.919.53 7.5 7.5 0 0 1-12.548 3.364l-1.902-1.903h3.183a.75.75 0 0 0 0-1.5H2.984a.75.75 0 0 0-.75.75v4.992a.75.75 0 0 0 1.5 0v-3.18l1.9 1.9a9 9 0 0 0 15.059-4.035.75.75 0 0 0-.53-.918Z\" clip-rule=\"evenodd\"/>",
        CheckCircle: "<path fill-rule=\"evenodd\" d=\"M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z\" clip-rule=\"evenodd\"/>",
        Cross: "<path fill-rule=\"evenodd\" d=\"M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z\" clip-rule=\"evenodd\"/>",
        Package: "<path fill-rule=\"evenodd\" d=\"M7.5 6v.75H5.513c-.96 0-1.764.724-1.865 1.679l-1.263 12A1.875 1.875 0 0 0 4.25 22.5h15.5a1.875 1.875 0 0 0 1.865-2.071l-1.263-12a1.875 1.875 0 0 0-1.865-1.679H16.5V6a4.5 4.5 0 1 0-9 0ZM12 3a3 3 0 0 0-3 3v.75h6V6a3 3 0 0 0-3-3Zm-3 8.25a3 3 0 1 0 6 0v-.75a.75.75 0 0 1 1.5 0v.75a4.5 4.5 0 1 1-9 0v-.75a.75.75 0 0 1 1.5 0v.75Z\" clip-rule=\"evenodd\"/>",
        Funnel: "<path fill-rule=\"evenodd\" d=\"M3.792 2.938A49.069 49.069 0 0 1 12 2.25c2.797 0 5.54.236 8.209.688a1.857 1.857 0 0 1 1.541 1.836v1.044a3 3 0 0 1-.879 2.121l-6.182 6.182a1.5 1.5 0 0 0-.439 1.061v2.927a3 3 0 0 1-1.658 2.684l-1.757.878A.75.75 0 0 1 9.75 21v-5.818a1.5 1.5 0 0 0-.44-1.06L3.13 7.938a3 3 0 0 1-.879-2.121V4.774c0-.897.64-1.683 1.542-1.836Z\" clip-rule=\"evenodd\"/>",
        DotsThreeCircle: "<path fill-rule=\"evenodd\" d=\"M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm0 8.625a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25ZM15.375 12a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0ZM7.5 10.875a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z\" clip-rule=\"evenodd\"/>",
    });

    function createIcon(name) {
        if (!Object.prototype.hasOwnProperty.call(ICONS, name)) return null;
        const icon = document.createElement('span');
        icon.className = 'tm-ds-icon';
        icon.setAttribute('data-tm-ds', '');
        icon.setAttribute('aria-hidden', 'true');
        icon.innerHTML = `<svg viewBox="0 0 24 24" focusable="false" xmlns="http://www.w3.org/2000/svg" fill="currentColor">${ICONS[name]}</svg>`;
        return icon;
    }

    let activeToast = null;
    let toastTimer = null;

    function showToast(message, tone = 'success') {
        if (typeof message !== 'string' || !message.trim() || !document.body) return false;

        clearTimeout(toastTimer);
        activeToast?.remove();

        const toast = document.createElement('div');
        tone = ['success', 'error', 'warning'].includes(tone) ? tone : 'success';
        toast.className = 'tm-ds-toast';
        toast.setAttribute('data-tm-ds-toast-tone', tone);
        toast.setAttribute('data-tm-ds', '');
        toast.setAttribute('data-tm-created', 'designSystem');
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        const icon = createIcon(tone === 'error' ? 'Cross' : tone === 'warning' ? 'ArrowClockwise' : 'CheckCircle');
        if (icon) toast.appendChild(icon);

        const text = document.createElement('span');
        text.className = 'tm-ds-text';
        text.textContent = message;
        toast.appendChild(text);
        document.body.appendChild(toast);
        activeToast = toast;

        toastTimer = setTimeout(() => {
            toast.remove();
            if (activeToast === toast) activeToast = null;
        }, 3000);

        return true;
    }

    function createSearch({ placeholder = '', label = placeholder || 'Поиск', clearLabel = 'Очистить поиск', value = '', onInput } = {}) {
        const element = document.createElement('div');
        element.className = 'tm-ds-search';
        element.setAttribute('data-tm-ds', '');

        const input = document.createElement('input');
        input.className = 'tm-ds-input';
        input.type = 'search';
        input.placeholder = placeholder;
        input.setAttribute('aria-label', label);
        input.autocomplete = 'off';
        input.value = value;

        const clear = document.createElement('button');
        clear.type = 'button';
        clear.className = 'tm-ds-search-clear';
        clear.setAttribute('aria-label', clearLabel);
        clear.title = clearLabel;
        clear.appendChild(createIcon('Cross'));

        function sync() {
            clear.hidden = !input.value;
        }

        function clearSearch() {
            if (!input.value || input.disabled || input.readOnly) return;
            input.value = '';
            input.focus();
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }

        input.addEventListener('input', () => {
            sync();
            if (typeof onInput === 'function') onInput(input.value);
        });
        input.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || !input.value || input.disabled || input.readOnly || event.isComposing) return;
            event.preventDefault();
            event.stopPropagation();
            clearSearch();
        });
        clear.addEventListener('click', clearSearch);
        element.append(input, clear);
        sync();

        return { element, input };
    }

    const root = document.documentElement;
    let scheduled = false;

    function detectTheme() {
        if (!document.body) return null;
        const color = getComputedStyle(document.body).color;
        const channels = color.match(/^rgba?\(([^)]+)\)$/i)?.[1].match(/\d+(?:\.\d+)?/g)?.slice(0, 3).map(Number);
        if (channels?.length === 3) {
            const [r, g, b] = channels;
            return (r * .299 + g * .587 + b * .114) > 150 ? 'dark' : 'light';
        }
        if (root.classList.contains('dark')) return 'dark';
        if (root.classList.contains('light')) return 'light';
        return null;
    }

    function syncTheme() {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
            scheduled = false;
            const theme = detectTheme();
            if (theme && root.getAttribute('data-tm-ds-theme') !== theme) {
                root.setAttribute('data-tm-ds-theme', theme);
            }
        });
    }

    function setColorSwatch(element, colors, before = false) {
        const values = Array.isArray(colors)
            ? colors.filter(value => typeof value === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value))
            : [];
        const className = before ? 'tm-ds-color-swatch-before' : 'tm-ds-color-swatch';

        if (!values.length) {
            element.classList.remove(className);
            element.style.removeProperty('--tm-ds-swatch-width');
            element.style.removeProperty('--tm-ds-swatch-colors');
            return false;
        }

        const width = 'calc(var(--tm-ds-swatch-size) * ' + values.length + ')';
        const gradient = values.length === 1 ? values[0] :
            'linear-gradient(to right, ' + values.map((color, index) =>
                color + ' ' + (index / values.length * 100) + '% ' + ((index + 1) / values.length * 100) + '%'
            ).join(', ') + ')';

        if (element.style.getPropertyValue('--tm-ds-swatch-width') !== width) {
            element.style.setProperty('--tm-ds-swatch-width', width);
        }
        if (element.style.getPropertyValue('--tm-ds-swatch-colors') !== gradient) {
            element.style.setProperty('--tm-ds-swatch-colors', gradient);
        }
        if (!element.classList.contains(className)) element.classList.add(className);
        return true;
    }

    function formatToolProgress(done, total) {
        const count = Number.isFinite(done) ? Math.max(0, done) : 0;
        return Number.isFinite(total) && total > 0
            ? count + ' / ' + total + ' · ' + Math.min(100, 100 * count / total).toFixed(1) + '%'
            : count + ' / —';
    }

    function createToolStatus(title) {
        const dialog = document.createElement('dialog');
        dialog.setAttribute('data-tm-tool-dialog', '');
        dialog.setAttribute('data-tm-created', 'tool-status');
        dialog.setAttribute('data-tm-ds', '');
        dialog.setAttribute('aria-label', title);

        function add(parent, tag, text = '', cls = '') {
            const node = document.createElement(tag);
            node.textContent = text;
            node.className = cls;
            parent.appendChild(node);
            return node;
        }

        add(dialog, 'h2', title, 'tm-ds-heading tm-ds-tool-title');
        const body = add(dialog, 'div', '', 'tm-ds-tool-body');
        const phase = add(body, 'p', 'Подготовка', 'tm-ds-text tm-ds-tool-phase');
        const progress = add(body, 'progress');
        progress.setAttribute('aria-label', 'Прогресс выполнения');
        const detail = add(body, 'p', '', 'tm-ds-text tm-ds-tool-detail');
        detail.setAttribute('role', 'status');
        const actions = add(dialog, 'div', '', 'tm-ds-tool-actions');
        let finished = false;

        function close() {
            if (dialog.open) dialog.close();
            dialog.remove();
        }

        dialog.addEventListener('cancel', event => {
            event.preventDefault();
            if (finished) close();
        });

        function open() {
            if (dialog.open) return;
            if (document.querySelector('[data-tm-tool-dialog][open]')) {
                throw Error('Закройте предыдущее окно инструмента');
            }
            document.body.appendChild(dialog);
            try {
                dialog.showModal();
            } catch (error) {
                dialog.remove();
                throw error;
            }
        }

        function button(text) {
            const node = add(actions, 'button', text, 'tm-ds-button');
            node.type = 'button';
            return node;
        }

        function setProgress(done, total) {
            if (Number.isFinite(total) && total > 0 && Number.isFinite(done)) {
                progress.max = total;
                progress.value = Math.max(0, Math.min(done, total));
            } else {
                progress.removeAttribute('value');
            }
        }

        function finish(stop) {
            finished = true;
            stop.disabled = false;
            stop.textContent = 'Закрыть';
            stop.onclick = close;
        }

        return { dialog, phase, progress, detail, actions, button, setProgress, open, close, finish };
    }

    function createToolProgress(title) {
        const ui = createToolStatus(title);
        const stop = ui.button('Остановить');
        const st = {
            stop: false, done: 0, total: 0, phase: 'Подготовка',
            start: performance.now(), phaseStart: performance.now(),
            failed: 0, concurrency: null, best: null
        };
        let finished = false, lastLog = -Infinity, lastPhase = '';

        stop.onclick = () => {
            st.stop = true;
            stop.textContent = 'Остановка…';
            stop.disabled = true;
        };

        function render() {
            const now = performance.now();
            const elapsed = Math.max(.001, (now - st.phaseStart) / 1000);
            const speed = st.done / elapsed;
            ui.phase.textContent = st.phase.startsWith('Ошибка:') ? 'Ошибка. Подробнее в Console' : st.phase;
            ui.setProgress(st.done, st.total);
            ui.detail.textContent = formatToolProgress(st.done, st.total);
            if (finished && st.failed) ui.detail.textContent += ' · Ошибки: ' + st.failed;
            if (finished || st.phase !== lastPhase || now - lastLog >= 5000) {
                console.log('[' + title + ']', st.phase, {
                    done: st.done, total: st.total, failed: st.failed,
                    speed, concurrency: st.concurrency, best: st.best,
                    etaSeconds: speed && st.total ? Math.max(0, Math.ceil((st.total - st.done) / speed)) : null,
                    elapsedSeconds: Math.ceil((now - st.start) / 1000)
                });
                lastLog = now;
                lastPhase = st.phase;
            }
        }

        function phase(name, total = 0) {
            st.phase = name;
            st.total = total;
            st.done = 0;
            st.phaseStart = performance.now();
            render();
        }

        function step(n = 1) {
            st.done += n;
            render();
        }

        function perf(cur, best) {
            st.concurrency = cur;
            st.best = best;
            render();
        }

        function finish(status = 'Завершено') {
            st.phase = status;
            finished = true;
            render();
            ui.finish(stop);
        }

        render();
        ui.open();
        return { st, phase, step, perf, finish, render, get finished() { return finished; } };
    }

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
        :root{
            --tm-ds-alternative100:#f6ecfc;
            --tm-ds-alternative200:#e0c1f4;
            --tm-ds-alternative500:#ac73e6;
            --tm-ds-alternative600:#9736e8;
            --tm-ds-alternative700:#8312d1;
            --tm-ds-buttonNeutral0:#ffffff;
            --tm-ds-buttonPrimary500:#7b79ff;
            --tm-ds-buttonPrimary600:#4945ff;
            --tm-ds-danger100:#fcecea;
            --tm-ds-danger200:#f5c0b8;
            --tm-ds-danger500:#ee5e52;
            --tm-ds-danger600:#d02b20;
            --tm-ds-danger700:#b72b1a;
            --tm-ds-neutral0:#ffffff;
            --tm-ds-neutral100:#f6f6f9;
            --tm-ds-neutral1000:#181826;
            --tm-ds-neutral150:#eaeaef;
            --tm-ds-neutral200:#dcdce4;
            --tm-ds-neutral300:#c0c0cf;
            --tm-ds-neutral400:#a5a5ba;
            --tm-ds-neutral500:#8e8ea9;
            --tm-ds-neutral600:#666687;
            --tm-ds-neutral700:#4a4a6a;
            --tm-ds-neutral800:#32324d;
            --tm-ds-neutral900:#212134;
            --tm-ds-primary100:#f0f0ff;
            --tm-ds-primary200:#d9d8ff;
            --tm-ds-primary500:#7b79ff;
            --tm-ds-primary600:#4945ff;
            --tm-ds-primary700:#271fe0;
            --tm-ds-secondary100:#eaf5ff;
            --tm-ds-secondary200:#b8e1ff;
            --tm-ds-secondary500:#66b7f1;
            --tm-ds-secondary600:#0c75af;
            --tm-ds-secondary700:#006096;
            --tm-ds-success100:#eafbe7;
            --tm-ds-success200:#c6f0c2;
            --tm-ds-success500:#5cb176;
            --tm-ds-success600:#328048;
            --tm-ds-success700:#2f6846;
            --tm-ds-warning100:#fdf4dc;
            --tm-ds-warning200:#fae7b9;
            --tm-ds-warning500:#f29d41;
            --tm-ds-warning600:#d9822f;
            --tm-ds-warning700:#be5d01;
            --tm-ds-radius:4px;
            --tm-ds-text-size:1.6rem;
            --tm-ds-text-line:1.5;
            --tm-ds-small-size:1.2rem;
            --tm-ds-small-line:1.33;
            --tm-ds-button-height:4rem;
            --tm-ds-input-height:calc(2.4rem + 2 * var(--tm-ds-space3) + 2px);
            --tm-ds-space0:0px;
            --tm-ds-space1:4px;
            --tm-ds-space2:8px;
            --tm-ds-space3:12px;
            --tm-ds-space4:16px;
            --tm-ds-space5:20px;
            --tm-ds-space6:24px;
            --tm-ds-space7:32px;
            --tm-ds-space8:40px;
            --tm-ds-space9:48px;
            --tm-ds-space10:56px;
            --tm-ds-space11:64px;
            --tm-ds-font-regular:400;
            --tm-ds-font-semibold:500;
            --tm-ds-font-bold:600;
            --tm-ds-sigma-size:1.1rem;
            --tm-ds-sigma-line:1.45;
            --tm-ds-heading-size:2rem;
            --tm-ds-heading-line:1.22;
            --tm-ds-icon-size:1.6rem;
            --tm-ds-nav-group-size:1.4rem;
            --tm-ds-nav-subgroup-size:1.3rem;
            --tm-ds-icon-button-xs-padding:0.7rem;
            --tm-ds-icon-button-padding:1.1rem;
            --tm-ds-swatch-size:18px;
        }
        :root[data-tm-ds-theme="dark"]{
            --tm-ds-alternative100:#181826;
            --tm-ds-alternative200:#4a4a6a;
            --tm-ds-alternative500:#ac73e6;
            --tm-ds-alternative600:#ac73e6;
            --tm-ds-alternative700:#e0c1f4;
            --tm-ds-buttonNeutral0:#ffffff;
            --tm-ds-buttonPrimary500:#7b79ff;
            --tm-ds-buttonPrimary600:#4945ff;
            --tm-ds-danger100:#181826;
            --tm-ds-danger200:#4a4a6a;
            --tm-ds-danger500:#ee5e52;
            --tm-ds-danger600:#ee5e52;
            --tm-ds-danger700:#ee5e52;
            --tm-ds-neutral0:#212134;
            --tm-ds-neutral100:#181826;
            --tm-ds-neutral1000:#ffffff;
            --tm-ds-neutral150:#32324d;
            --tm-ds-neutral200:#4a4a6a;
            --tm-ds-neutral300:#666687;
            --tm-ds-neutral400:#a5a5ba;
            --tm-ds-neutral500:#c0c0cf;
            --tm-ds-neutral600:#a5a5ba;
            --tm-ds-neutral700:#eaeaef;
            --tm-ds-neutral800:#ffffff;
            --tm-ds-neutral900:#ffffff;
            --tm-ds-primary100:#181826;
            --tm-ds-primary200:#4a4a6a;
            --tm-ds-primary500:#4945ff;
            --tm-ds-primary600:#7b79ff;
            --tm-ds-primary700:#7b79ff;
            --tm-ds-secondary100:#181826;
            --tm-ds-secondary200:#4a4a6a;
            --tm-ds-secondary500:#66b7f1;
            --tm-ds-secondary600:#66b7f1;
            --tm-ds-secondary700:#b8e1ff;
            --tm-ds-success100:#181826;
            --tm-ds-success200:#4a4a6a;
            --tm-ds-success500:#5cb176;
            --tm-ds-success600:#5cb176;
            --tm-ds-success700:#c6f0c2;
            --tm-ds-warning100:#181826;
            --tm-ds-warning200:#4a4a6a;
            --tm-ds-warning500:#f29d41;
            --tm-ds-warning600:#f29d41;
            --tm-ds-warning700:#fae7b9;
        }
        @media(min-width:768px){
            :root{
                --tm-ds-text-size:1.4rem;
                --tm-ds-text-line:1.43;
                --tm-ds-button-height:3.2rem;
                --tm-ds-input-height:calc(2.2rem + 2 * var(--tm-ds-space2) + 2px);
                --tm-ds-heading-size:1.8rem;
                --tm-ds-icon-button-xs-padding:0.2rem;
                --tm-ds-icon-button-padding:0.7rem;
            }
        }
        [data-tm-ds] .tm-ds-text,
        [data-tm-ds] .tm-ds-link,
        [data-tm-ds] .tm-ds-status{
            font-family:inherit;font-size:var(--tm-ds-text-size);
            font-weight:400;line-height:var(--tm-ds-text-line)
        }
        [data-tm-ds] .tm-ds-text{color:var(--tm-ds-neutral800)}
        [data-tm-ds] .tm-ds-meta{
            font-family:inherit;font-size:var(--tm-ds-small-size);
            font-weight:400;line-height:var(--tm-ds-small-line);color:var(--tm-ds-neutral600)
        }
        [data-tm-ds] .tm-ds-link{color:var(--tm-ds-primary600);text-decoration:none}
        [data-tm-ds] .tm-ds-link:hover{text-decoration:underline}
        [data-tm-ds] .tm-ds-input{
            box-sizing:border-box;border:1px solid var(--tm-ds-neutral200);
            border-radius:var(--tm-ds-radius);background:var(--tm-ds-neutral0);
            color:var(--tm-ds-neutral800);font:inherit;font-size:var(--tm-ds-text-size);
            font-weight:400;line-height:2.4rem;padding:12px 16px;outline:none
        }
        @media(min-width:768px){
            [data-tm-ds] .tm-ds-input{line-height:2.2rem;padding:8px 16px}
        }
        [data-tm-ds] .tm-ds-input::placeholder{color:var(--tm-ds-neutral600);opacity:1}
        [data-tm-ds] .tm-ds-input:focus{
            border-color:var(--tm-ds-primary600);box-shadow:0 0 0 1px var(--tm-ds-primary600)
        }
        .tm-ds-toast[data-tm-ds]{
            position:fixed;top:var(--tm-ds-space4);left:50%;transform:translateX(-50%);
            z-index:10000;display:flex;align-items:center;gap:var(--tm-ds-space3);
            box-sizing:border-box;max-width:calc(100% - 32px);
            padding:var(--tm-ds-space4) var(--tm-ds-space5);
            border:1px solid var(--tm-ds-success200);border-radius:var(--tm-ds-radius);
            background:var(--tm-ds-success100);color:var(--tm-ds-neutral800);
            border-inline-start:4px solid var(--tm-ds-success600);
            pointer-events:none;overflow-wrap:anywhere
        }
        .tm-ds-toast[data-tm-ds]>.tm-ds-icon{
            flex:0 0 auto;color:var(--tm-ds-success700);width:2rem;height:2rem
        }
        .tm-ds-toast[data-tm-ds][data-tm-ds-toast-tone="error"]{
            border-color:var(--tm-ds-danger200);border-inline-start-color:var(--tm-ds-danger600);
            background:var(--tm-ds-danger100)
        }
        .tm-ds-toast[data-tm-ds][data-tm-ds-toast-tone="error"]>.tm-ds-icon{color:var(--tm-ds-danger700)}
        .tm-ds-toast[data-tm-ds][data-tm-ds-toast-tone="warning"]{
            border-color:var(--tm-ds-warning200);border-inline-start-color:var(--tm-ds-warning600);
            background:var(--tm-ds-warning100)
        }
        .tm-ds-toast[data-tm-ds][data-tm-ds-toast-tone="warning"]>.tm-ds-icon{color:var(--tm-ds-warning700)}
        .tm-ds-toast[data-tm-ds]>.tm-ds-text{font-weight:var(--tm-ds-font-bold)}
        .tm-ds-search[data-tm-ds]{
            position:relative;display:flex;align-items:center;min-width:0
        }
        .tm-ds-search[data-tm-ds]>.tm-ds-input{
            width:100%;min-width:0;padding-inline-end:var(--tm-ds-space8);
            appearance:none
        }
        .tm-ds-search[data-tm-ds]>.tm-ds-input::-webkit-search-cancel-button{
            display:none;appearance:none;-webkit-appearance:none
        }
        .tm-ds-search[data-tm-ds]>.tm-ds-search-clear{
            position:absolute;inset-inline-end:var(--tm-ds-space2);top:50%;
            transform:translateY(-50%);
        }
        .tm-ds-search[data-tm-ds]>.tm-ds-search-clear,
        .tm-ds-field-clear[data-tm-ds]{
            display:inline-flex;align-items:center;
            justify-content:center;width:var(--tm-ds-space6);height:var(--tm-ds-space6);
            padding:0;border:0;border-radius:var(--tm-ds-radius);
            background:transparent;color:var(--tm-ds-neutral600);cursor:pointer
        }
        .tm-ds-search[data-tm-ds]>.tm-ds-search-clear:hover,
        .tm-ds-field-clear[data-tm-ds]:hover{
            background:var(--tm-ds-neutral150);color:var(--tm-ds-neutral800)
        }
        .tm-ds-search[data-tm-ds]>.tm-ds-search-clear:focus-visible,
        .tm-ds-field-clear[data-tm-ds]:focus-visible{
            outline:2px solid var(--tm-ds-primary600);outline-offset:1px
        }
        .tm-ds-field-clear[data-tm-ds][hidden],
        .tm-ds-search[data-tm-ds]>.tm-ds-search-clear[hidden],
        .tm-ds-search[data-tm-ds]>input:is(:disabled,[readonly])+.tm-ds-search-clear{
            display:none
        }

        [data-tm-ds] .tm-ds-button{
            display:inline-flex;align-items:center;justify-content:center;gap:8px;
            box-sizing:border-box;min-height:var(--tm-ds-button-height);padding:0 16px;
            border:1px solid var(--tm-ds-neutral200);border-radius:var(--tm-ds-radius);
            background:var(--tm-ds-neutral0);color:var(--tm-ds-neutral800);
            font:inherit;font-size:var(--tm-ds-small-size);font-weight:600;
            line-height:var(--tm-ds-small-line);cursor:pointer
        }
        [data-tm-ds] .tm-ds-button:hover:not(:disabled){background:var(--tm-ds-neutral100)}
        [data-tm-ds] .tm-ds-button[aria-current="page"]:not(:disabled){
            border-color:var(--tm-ds-primary200);background:var(--tm-ds-primary100);
            color:var(--tm-ds-primary700)
        }
        [data-tm-ds] .tm-ds-button[aria-current="page"]:hover:not(:disabled){
            background:var(--tm-ds-neutral0)
        }
        [data-tm-ds] .tm-ds-button:active:not(:disabled){background:var(--tm-ds-neutral150)}
        [data-tm-ds] .tm-ds-button.tm-ds-button-secondary:not(:disabled){
            border-color:var(--tm-ds-primary200);
            background:var(--tm-ds-primary100);color:var(--tm-ds-primary700)
        }
        [data-tm-ds] .tm-ds-button.tm-ds-button-secondary:hover:not(:disabled){
            background:var(--tm-ds-neutral0)
        }
        [data-tm-ds] .tm-ds-button.tm-ds-button-secondary:active:not(:disabled){
            background:var(--tm-ds-neutral0);border-color:var(--tm-ds-primary600);
            color:var(--tm-ds-primary600)
        }
        [data-tm-ds] .tm-ds-button:disabled,
        [data-tm-ds] .tm-ds-input:disabled{
            border-color:var(--tm-ds-neutral200);background:var(--tm-ds-neutral150);
            color:var(--tm-ds-neutral600);cursor:default
        }
        [data-tm-ds] .tm-ds-button:focus-visible,
        [data-tm-ds] .tm-ds-link:focus-visible,
        [data-tm-ds] .tm-ds-page:focus-visible{
            outline:2px solid var(--tm-ds-primary600);outline-offset:2px
        }
        [data-tm-ds] .tm-ds-page{
            display:inline-flex;align-items:center;justify-content:center;
            box-sizing:border-box;min-width:32px;min-height:32px;padding:4px 8px;
            border:1px solid transparent;border-radius:var(--tm-ds-radius);
            background:transparent;color:var(--tm-ds-neutral800);
            font:inherit;font-size:var(--tm-ds-small-size);line-height:var(--tm-ds-small-line);
            cursor:pointer
        }
        [data-tm-ds] .tm-ds-page:hover:not(:disabled){border-color:var(--tm-ds-neutral200)}
        [data-tm-ds] .tm-ds-page[data-active="true"]{
            background:var(--tm-ds-neutral0);color:var(--tm-ds-primary700);
            border-color:var(--tm-ds-neutral200);font-weight:600
        }
        [data-tm-ds] .tm-ds-page:disabled{color:var(--tm-ds-neutral300);cursor:default}
        [data-tm-ds] .tm-ds-status{
            display:inline-flex;align-items:center;box-sizing:border-box;
            padding:4px 8px;border:1px solid var(--tm-ds-neutral200);border-radius:var(--tm-ds-radius);
            background:var(--tm-ds-neutral100);color:var(--tm-ds-neutral600);
            font-weight:600;text-transform:capitalize;white-space:nowrap
        }
        [data-tm-ds] .tm-ds-status[data-status="published"]{
            background:var(--tm-ds-success100);border-color:var(--tm-ds-success200);color:var(--tm-ds-success600)
        }
        [data-tm-ds] .tm-ds-status[data-status="modified"]{
            background:var(--tm-ds-alternative100);border-color:var(--tm-ds-alternative200);color:var(--tm-ds-alternative600)
        }
        [data-tm-ds] .tm-ds-status[data-status="draft"]{
            background:var(--tm-ds-secondary100);border-color:var(--tm-ds-secondary200);color:var(--tm-ds-secondary600)
        }
        :where([data-tm-ds]) .tm-ds-heading,
        .tm-ds-heading:where([data-tm-ds]){
            font-family:inherit;font-size:var(--tm-ds-heading-size);
            line-height:var(--tm-ds-heading-line);font-weight:var(--tm-ds-font-bold);
            color:var(--tm-ds-neutral800)
        }
        :where([data-tm-ds]) .tm-ds-sigma{
            font-family:inherit;font-size:var(--tm-ds-sigma-size);
            line-height:var(--tm-ds-sigma-line);font-weight:var(--tm-ds-font-bold);
            text-transform:uppercase;color:var(--tm-ds-neutral600)
        }
        :where([data-tm-ds]) .tm-ds-tablist,
        .tm-ds-tablist:where([data-tm-ds]){
            display:flex;align-items:stretch;flex-wrap:wrap;position:relative;z-index:0
        }
        :where([data-tm-ds]) .tm-ds-tab{
            position:relative;display:inline-flex;align-items:center;justify-content:center;
            box-sizing:border-box;padding:var(--tm-ds-space4);border:0;
            background:transparent;color:var(--tm-ds-neutral600);
            font-family:inherit;font-size:var(--tm-ds-sigma-size);
            line-height:1.2rem;font-weight:var(--tm-ds-font-bold);
            text-transform:uppercase;cursor:pointer
        }
        :where([data-tm-ds]) .tm-ds-tab[aria-selected="true"]{
            color:var(--tm-ds-primary700)
        }
        :where([data-tm-ds]) .tm-ds-tab[aria-selected="true"]::after{
            content:'';position:absolute;bottom:0;left:0;width:100%;height:0.2rem;
            background:currentColor;pointer-events:none
        }
        :where([data-tm-ds]) .tm-ds-tab:is(:disabled,[aria-disabled="true"]){
            color:var(--tm-ds-neutral400);cursor:not-allowed
        }
        :where([data-tm-ds]) .tm-ds-icon-button{
            display:inline-flex;align-items:center;justify-content:center;
            box-sizing:border-box;padding:var(--tm-ds-icon-button-padding);
            border:1px solid var(--tm-ds-neutral200);border-radius:var(--tm-ds-radius);
            background:var(--tm-ds-neutral0);color:var(--tm-ds-neutral500);
            text-decoration:none;cursor:pointer
        }
        :where([data-tm-ds]) .tm-ds-icon-button[data-size="XS"]{
            padding:var(--tm-ds-icon-button-xs-padding)
        }
        :where([data-tm-ds]) .tm-ds-icon-button svg{
            display:block;width:var(--tm-ds-icon-size);height:var(--tm-ds-icon-size);
            flex-shrink:0;pointer-events:none
        }
        :where([data-tm-ds]) .tm-ds-icon-button:hover:not(:disabled):not([aria-disabled="true"]){
            background:var(--tm-ds-neutral100);color:var(--tm-ds-neutral600)
        }
        :where([data-tm-ds]) .tm-ds-icon-button:active:not(:disabled):not([aria-disabled="true"]){
            background:var(--tm-ds-neutral150)
        }
        :where([data-tm-ds]) .tm-ds-icon-button:is(:disabled,[aria-disabled="true"]){
            border-color:var(--tm-ds-neutral200);background:var(--tm-ds-neutral150);
            color:var(--tm-ds-neutral600);cursor:default
        }
        :where([data-tm-ds]) .tm-ds-tab:focus-visible,
        :where([data-tm-ds]) .tm-ds-icon-button:focus-visible,
        :where([data-tm-ds]) .tm-ds-nav-link:focus-visible{
            outline:2px solid var(--tm-ds-primary600);outline-offset:2px
        }
        :where([data-tm-ds]) .tm-ds-badge,
        [data-tm-ds-badge-pair]::before,
        [data-tm-ds-badge-pair]::after{
            display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;
            min-width:var(--tm-ds-space5);padding:0.7rem var(--tm-ds-space2);
            border-radius:var(--tm-ds-radius);background:var(--tm-ds-neutral150);
            color:var(--tm-ds-neutral600);font-family:inherit;font-size:var(--tm-ds-sigma-size);
            line-height:1rem;font-weight:var(--tm-ds-font-bold);text-transform:uppercase;
            white-space:nowrap
        }
        [data-tm-ds-short-label]{
            font-size:0!important
        }
        [data-tm-ds-short-label]::after{
            content:attr(data-tm-ds-short-label);
            font-family:inherit;font-size:var(--tm-ds-text-size);
            font-weight:var(--tm-ds-font-semibold);line-height:var(--tm-ds-text-line)
        }
        [data-tm-ds-compact-control][data-tm-ds-short-label]::after{
            color:var(--tm-ds-neutral800)
        }
        [data-tm-ds-compact-options] [role="option"]{
            justify-content:center!important;
            min-height:var(--tm-ds-button-height);
            padding:var(--tm-ds-space1) var(--tm-ds-space2)!important;
            box-sizing:border-box
        }
        [data-tm-ds-compact-options] [role="option"] [data-tm-ds-short-label]{
            display:inline-block;text-align:center;width:100%
        }
        [data-tm-ds-compact-options] [role="option"][data-state="checked"],
        [data-tm-ds-compact-options] [role="option"][aria-selected="true"]:not([data-state]){
            background:var(--tm-ds-primary100);color:var(--tm-ds-primary600)
        }
        [data-tm-ds-compact-options] [role="option"][data-state="checked"] [data-tm-ds-short-label]::after,
        [data-tm-ds-compact-options] [role="option"][aria-selected="true"]:not([data-state]) [data-tm-ds-short-label]::after{
            color:var(--tm-ds-primary600)
        }
        [data-tm-ds-visually-hidden]{
            position:absolute!important;width:1px!important;height:1px!important;
            padding:0!important;margin:-1px!important;overflow:hidden!important;
            clip-path:inset(50%)!important;white-space:nowrap!important
        }
        [data-tm-ds-compact-control]{
            display:inline-flex!important;align-items:center!important;
            justify-content:center!important;box-sizing:border-box!important;
            width:var(--tm-ds-button-height)!important;min-width:var(--tm-ds-button-height)!important;
            height:var(--tm-ds-button-height)!important;padding:0!important;gap:0!important;
            position:relative
        }
        :where([data-tm-ds]) .tm-ds-badge[data-size="S"]{
            padding:0.3rem var(--tm-ds-space1);border-radius:2px
        }
        :where([data-tm-ds]) .tm-ds-badge[data-active="true"]{
            background:var(--tm-ds-primary200);color:var(--tm-ds-primary600)
        }
        :where([data-tm-ds]) .tm-ds-nav-link{
            color:var(--tm-ds-neutral800);background:var(--tm-ds-neutral100);
            font-family:inherit;font-size:var(--tm-ds-text-size);
            line-height:var(--tm-ds-text-line);text-decoration:none
        }
        :where([data-tm-ds]) .tm-ds-nav-link:is([aria-current="page"],[data-active="true"]){
            color:var(--tm-ds-primary700);background:var(--tm-ds-primary100);
            font-weight:var(--tm-ds-font-semibold);
            border-inline-end:2px solid var(--tm-ds-primary600)
        }
        :where([data-tm-ds]) .tm-ds-nav-link:focus-visible{outline-offset:-2px}
        .tm-ds-icon[data-tm-ds]{
            display:inline-flex;align-items:center;justify-content:center;
            flex:0 0 var(--tm-ds-icon-size);width:var(--tm-ds-icon-size);
            height:var(--tm-ds-icon-size);line-height:0;pointer-events:none
        }
        .tm-ds-icon[data-tm-ds]>svg{
            display:block;width:100%;height:100%;fill:currentColor
        }
        :where([data-tm-ds]) .tm-ds-nav-group{
            display:flex;align-items:center;gap:var(--tm-ds-space2);
            width:100%;min-height:var(--tm-ds-space7);box-sizing:border-box;
            padding:var(--tm-ds-space2) var(--tm-ds-space3);
            border:0;border-radius:var(--tm-ds-radius);
            background:transparent;color:var(--tm-ds-neutral800);
            font-family:inherit;font-size:var(--tm-ds-nav-group-size);
            font-weight:var(--tm-ds-font-bold);line-height:var(--tm-ds-text-line);
            text-align:start;text-transform:none;cursor:pointer;box-shadow:none
        }
        :where([data-tm-ds]) .tm-ds-nav-group[data-level="subgroup"]{
            font-size:var(--tm-ds-nav-subgroup-size);
            font-weight:var(--tm-ds-font-semibold)
        }
        :where([data-tm-ds]) .tm-ds-nav-group:hover{
            background:var(--tm-ds-neutral200);color:var(--tm-ds-neutral900)
        }
        :where([data-tm-ds]) .tm-ds-nav-group:focus-visible{
            outline:2px solid var(--tm-ds-primary600);outline-offset:-2px
        }
        :where([data-tm-ds]) .tm-ds-nav-group>.tm-ds-nav-group-icon{
            color:var(--tm-ds-primary600)
        }
        :where([data-tm-ds]) .tm-ds-nav-group[data-level="subgroup"]>.tm-ds-nav-group-icon{
            color:var(--tm-ds-secondary600)
        }
        :where([data-tm-ds]) .tm-ds-nav-group>.tm-ds-nav-group-chevron{
            margin-inline-start:auto;color:var(--tm-ds-neutral600)
        }
        :where([data-tm-ds]) .tm-ds-nav-group[aria-expanded="false"]>.tm-ds-nav-group-chevron{
            transform:rotate(-90deg)
        }
        .tm-ds-color-swatch,
        .tm-ds-color-swatch-before::before{
            display:inline-block;flex-shrink:0;
            width:var(--tm-ds-swatch-width,var(--tm-ds-swatch-size));
            height:var(--tm-ds-swatch-size);margin-inline-end:6px;
            vertical-align:middle;border-radius:var(--tm-ds-radius);
            box-shadow:inset 0 0 0 1px var(--tm-ds-neutral300);
            background:var(--tm-ds-swatch-colors);pointer-events:none
        }
        .tm-ds-color-swatch-before::before{content:''}

        [data-tm-tool-dialog]{
            position:fixed;inset:0;margin:auto;width:min(640px,calc(100vw - 32px));
            height:fit-content;max-height:calc(100dvh - 32px);overflow:auto;
            padding:var(--tm-ds-space6);box-sizing:border-box;
            border:1px solid var(--tm-ds-neutral200);border-radius:var(--tm-ds-radius);
            background:var(--tm-ds-neutral0);color:var(--tm-ds-neutral800);
            box-shadow:0 16px 48px rgba(0,0,0,.35);font:inherit;outline:none
        }
        [data-tm-tool-dialog]::backdrop{background:rgba(3,3,20,.58)}
        [data-tm-tool-dialog] [hidden]{display:none!important}
        [data-tm-tool-dialog] .tm-ds-tool-title{margin:0}
        [data-tm-tool-dialog] .tm-ds-tool-body{
            display:flex;flex-direction:column;gap:var(--tm-ds-space4);
            margin-top:var(--tm-ds-space5)
        }
        [data-tm-tool-dialog] .tm-ds-tool-phase{
            margin:0;font-weight:var(--tm-ds-font-bold);overflow-wrap:anywhere
        }
        [data-tm-tool-dialog] .tm-ds-tool-detail{
            margin:0;white-space:pre-wrap;overflow-wrap:anywhere;
            line-height:1.7;font-variant-numeric:tabular-nums
        }
        [data-tm-tool-dialog] progress{
            display:block;width:100%;height:8px;accent-color:var(--tm-ds-primary600);
            border:0;border-radius:var(--tm-ds-radius);overflow:hidden;
            appearance:none;background:var(--tm-ds-neutral150)
        }
        [data-tm-tool-dialog] progress::-webkit-progress-bar{
            background:var(--tm-ds-neutral150);border-radius:var(--tm-ds-radius)
        }
        [data-tm-tool-dialog] progress::-webkit-progress-value{
            background:var(--tm-ds-primary600);border-radius:var(--tm-ds-radius)
        }
        [data-tm-tool-dialog] progress::-moz-progress-bar{background:var(--tm-ds-primary600)}
        [data-tm-tool-dialog] progress:indeterminate{
            appearance:auto;accent-color:var(--tm-ds-primary600)
        }
        [data-tm-tool-dialog] .tm-ds-tool-actions{
            display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;
            gap:var(--tm-ds-space2);margin-top:var(--tm-ds-space5);
            padding-top:var(--tm-ds-space4);border-top:1px solid var(--tm-ds-neutral200)
        }

        [data-tm-tool-dialog][data-tm-launcher="unified"]{
            width:min(1000px,calc(100vw - 48px));
            padding:var(--tm-ds-space5);border-radius:6px;
            background:var(--tm-ds-neutral100)
        }
        [data-tm-tool-dialog][data-tm-launcher="auth"]{
            width:min(400px,calc(100vw - 32px))
        }
        [data-tm-launcher]:not([data-tm-launcher="auth"]) .tm-ds-tool-title{
            position:absolute;width:1px;height:1px;padding:0;margin:-1px;
            overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0
        }
        [data-tm-launcher] .tm-ds-tool-title:focus{outline:none}
        [data-tm-launcher]:not([data-tm-launcher="auth"]) .tm-ds-tool-body{
            margin-top:0;gap:14px
        }
        [data-tm-launcher] .tm-ds-launcher-grid{
            display:grid;grid-auto-flow:column;grid-auto-columns:minmax(220px,1fr);
            gap:14px;align-items:start;overflow-x:auto
        }
        [data-tm-launcher] .tm-ds-launcher-column{
            display:flex;flex-direction:column;gap:14px;min-width:0
        }
        [data-tm-launcher] .tm-ds-launcher-section{
            display:flex;flex-direction:column;gap:var(--tm-ds-space2);min-width:0;
            padding:14px;border:1px solid var(--tm-ds-neutral150);border-radius:6px;
            background:color-mix(in srgb,var(--tm-ds-neutral100) 50%,var(--tm-ds-neutral0))
        }
        [data-tm-launcher] .tm-ds-launcher-group-title{
            margin:0 0 2px;color:var(--tm-ds-neutral600);
            font-size:12px;font-weight:var(--tm-ds-font-bold);
            line-height:1.35;letter-spacing:.02em
        }
        [data-tm-ds] .tm-ds-button:is(.tm-ds-launcher-item,.tm-ds-launcher-stage){
            width:100%;justify-content:flex-start;min-height:0;padding:12px 14px;
            border:1px solid var(--tm-ds-neutral200);background:var(--tm-ds-neutral0);
            color:var(--tm-ds-neutral1000);
            font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;
            font-size:13px;font-weight:var(--tm-ds-font-bold);line-height:1.35;
            overflow-wrap:anywhere;text-align:left;
            transition:background 120ms ease,border-color 120ms ease
        }
        [data-tm-ds] .tm-ds-button:is(.tm-ds-launcher-item,.tm-ds-launcher-stage):hover:not(:disabled){
            background:var(--tm-ds-neutral150);border-color:var(--tm-ds-neutral300)
        }
        [data-tm-ds] .tm-ds-button:is(.tm-ds-launcher-item,.tm-ds-launcher-stage):active:not(:disabled){
            background:var(--tm-ds-neutral200)
        }
        [data-tm-ds] .tm-ds-button:is(.tm-ds-launcher-item,.tm-ds-launcher-stage):disabled{
            opacity:.55;cursor:default
        }
        [data-tm-launcher] .tm-ds-launcher-workflow{
            display:flex;flex-direction:column;gap:var(--tm-ds-space2);min-width:0
        }
        [data-tm-launcher] .tm-ds-launcher-workflow+.tm-ds-launcher-workflow{
            margin-top:var(--tm-ds-space2)
        }
        [data-tm-launcher] .tm-ds-launcher-workflow>.tm-ds-text{
            font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;
            font-size:13px;font-weight:var(--tm-ds-font-bold);overflow-wrap:anywhere
        }
        [data-tm-launcher] .tm-ds-launcher-stages{
            display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tm-ds-space2)
        }
        [data-tm-ds] .tm-ds-button.tm-ds-launcher-stage{justify-content:center}
        [data-tm-launcher] .tm-ds-launcher-description{
            margin:var(--tm-ds-space2) 0 0
        }
        [data-tm-launcher] .tm-ds-launcher-form{
            display:flex;flex-direction:column;gap:var(--tm-ds-space4);
            margin-top:var(--tm-ds-space5)
        }
        [data-tm-launcher] .tm-ds-launcher-field{
            display:flex;flex-direction:column;gap:var(--tm-ds-space1)
        }
        [data-tm-launcher] .tm-ds-launcher-field>label{
            font-weight:var(--tm-ds-font-bold);font-size:var(--tm-ds-small-size)
        }
        [data-tm-launcher] .tm-ds-launcher-field>.tm-ds-input{width:100%}
        [data-tm-launcher] .tm-ds-launcher-error{
            margin:0;color:var(--tm-ds-danger600)
        }
        [data-tm-ds] .tm-ds-input[aria-invalid="true"]{border-color:var(--tm-ds-danger600)}
        [data-tm-ds] .tm-ds-input[aria-invalid="true"]:focus{
            box-shadow:0 0 0 1px var(--tm-ds-danger600)
        }
        [data-tm-ds] .tm-ds-button.tm-ds-button-primary:not(:disabled){
            background:var(--tm-ds-buttonPrimary600);border-color:var(--tm-ds-buttonPrimary600);
            color:var(--tm-ds-buttonNeutral0)
        }
        [data-tm-ds] .tm-ds-button.tm-ds-button-primary:hover:not(:disabled){
            background:var(--tm-ds-buttonPrimary500);border-color:var(--tm-ds-buttonPrimary500)
        }
        @media(max-width:420px){
            [data-tm-tool-dialog]{padding:var(--tm-ds-space4)}
            [data-tm-tool-dialog] .tm-ds-tool-actions>button{flex:1}
        }

    `;
    if (!document.getElementById(STYLE_ID)) (document.head || root).appendChild(style);

    tm.design = { syncTheme, setColorSwatch, createToolStatus, createToolProgress, formatToolProgress, createIcon, createSearch, showToast };
    new MutationObserver(syncTheme).observe(root, {
        attributes: true, attributeFilter: ['class', 'style']
    });
    document.addEventListener('DOMContentLoaded', syncTheme, { once: true });
    window.addEventListener('pageshow', syncTheme);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) syncTheme();
    });
    window.setInterval(() => {
        if (!document.hidden) syncTheme();
    }, 1000);
    syncTheme();
})();
