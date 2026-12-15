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
        OutlineHome: "<path d=\"M8.543 2.232a.75.75 0 0 0-1.085 0l-5.25 5.5A.75.75 0 0 0 2.75 9H4v4a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1a1 1 0 1 1 2 0v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V9h1.25a.75.75 0 0 0 .543-1.268l-5.25-5.5Z\"/>",
        OutlineContentManager: "<path d=\"M3.5 2A1.5 1.5 0 0 0 2 3.5v2A1.5 1.5 0 0 0 3.5 7h2A1.5 1.5 0 0 0 7 5.5v-2A1.5 1.5 0 0 0 5.5 2h-2ZM3.5 9A1.5 1.5 0 0 0 2 10.5v2A1.5 1.5 0 0 0 3.5 14h2A1.5 1.5 0 0 0 7 12.5v-2A1.5 1.5 0 0 0 5.5 9h-2ZM9 3.5A1.5 1.5 0 0 1 10.5 2h2A1.5 1.5 0 0 1 14 3.5v2A1.5 1.5 0 0 1 12.5 7h-2A1.5 1.5 0 0 1 9 5.5v-2ZM10.5 9A1.5 1.5 0 0 0 9 10.5v2a1.5 1.5 0 0 0 1.5 1.5h2a1.5 1.5 0 0 0 1.5-1.5v-2A1.5 1.5 0 0 0 12.5 9h-2Z\"/>",
        OutlineMediaLibrary: "<path fill-rule=\"evenodd\" d=\"M2 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4Zm10.5 5.707a.5.5 0 0 0-.146-.353l-1-1a.5.5 0 0 0-.708 0L9.354 9.646a.5.5 0 0 1-.708 0L6.354 7.354a.5.5 0 0 0-.708 0l-2 2a.5.5 0 0 0-.146.353V12a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5V9.707ZM12 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z\" clip-rule=\"evenodd\"/>",
        OutlineRefresh: "<path fill-rule=\"evenodd\" d=\"M13.836 2.477a.75.75 0 0 1 .75.75v3.182a.75.75 0 0 1-.75.75h-3.182a.75.75 0 0 1 0-1.5h1.37l-.84-.841a4.5 4.5 0 0 0-7.08.932.75.75 0 0 1-1.3-.75 6 6 0 0 1 9.44-1.242l.842.84V3.227a.75.75 0 0 1 .75-.75Zm-.911 7.5A.75.75 0 0 1 13.199 11a6 6 0 0 1-9.44 1.241l-.84-.84v1.371a.75.75 0 0 1-1.5 0V9.591a.75.75 0 0 1 .75-.75H5.35a.75.75 0 0 1 0 1.5H3.98l.841.841a4.5 4.5 0 0 0 7.08-.932.75.75 0 0 1 1.025-.273Z\" clip-rule=\"evenodd\"/>",
        Archive: "<path d=\"M3 2a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H3Z\"/><path fill-rule=\"evenodd\" d=\"M3 6h10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Zm3 2.75A.75.75 0 0 1 6.75 8h2.5a.75.75 0 0 1 0 1.5h-2.5A.75.75 0 0 1 6 8.75Z\" clip-rule=\"evenodd\"/>",
        Stack: "<path d=\"M7.628 1.099a.75.75 0 0 1 .744 0l5.25 3a.75.75 0 0 1 0 1.302l-5.25 3a.75.75 0 0 1-.744 0l-5.25-3a.75.75 0 0 1 0-1.302l5.25-3Z\"/><path d=\"m2.57 7.24-.192.11a.75.75 0 0 0 0 1.302l5.25 3a.75.75 0 0 0 .744 0l5.25-3a.75.75 0 0 0 0-1.303l-.192-.11-4.314 2.465a2.25 2.25 0 0 1-2.232 0L2.57 7.239Z\"/><path d=\"m2.378 10.6.192-.11 4.314 2.464a2.25 2.25 0 0 0 2.232 0l4.314-2.465.192.11a.75.75 0 0 1 0 1.303l-5.25 3a.75.75 0 0 1-.744 0l-5.25-3a.75.75 0 0 1 0-1.303Z\"/>",
        Folder: "<path d=\"M2 3.5A1.5 1.5 0 0 1 3.5 2h2.879a1.5 1.5 0 0 1 1.06.44l1.122 1.12A1.5 1.5 0 0 0 9.62 4H12.5A1.5 1.5 0 0 1 14 5.5v1.401a2.986 2.986 0 0 0-1.5-.401h-9c-.546 0-1.059.146-1.5.401V3.5ZM2 9.5v3A1.5 1.5 0 0 0 3.5 14h9a1.5 1.5 0 0 0 1.5-1.5v-3A1.5 1.5 0 0 0 12.5 8h-9A1.5 1.5 0 0 0 2 9.5Z\"/>",
        PriceTag: "<path fill-rule=\"evenodd\" d=\"M4.5 2A2.5 2.5 0 0 0 2 4.5v2.879a2.5 2.5 0 0 0 .732 1.767l4.5 4.5a2.5 2.5 0 0 0 3.536 0l2.878-2.878a2.5 2.5 0 0 0 0-3.536l-4.5-4.5A2.5 2.5 0 0 0 7.38 2H4.5ZM5 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z\" clip-rule=\"evenodd\"/>",
        File: "<path fill-rule=\"evenodd\" d=\"M4 2a1.5 1.5 0 0 0-1.5 1.5v9A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5V6.621a1.5 1.5 0 0 0-.44-1.06L9.94 2.439A1.5 1.5 0 0 0 8.878 2H4Zm1 5.75A.75.75 0 0 1 5.75 7h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 5 7.75Zm0 3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z\" clip-rule=\"evenodd\"/>",
        PinMap: "<path fill-rule=\"evenodd\" d=\"m7.539 14.841.003.003.002.002a.755.755 0 0 0 .912 0l.002-.002.003-.003.012-.009a5.57 5.57 0 0 0 .19-.153 15.588 15.588 0 0 0 2.046-2.082c1.101-1.362 2.291-3.342 2.291-5.597A5 5 0 0 0 3 7c0 2.255 1.19 4.235 2.292 5.597a15.591 15.591 0 0 0 2.046 2.082 8.916 8.916 0 0 0 .189.153l.012.01ZM8 8.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z\" clip-rule=\"evenodd\"/>",
        Store: "<path d=\"M4.5 7c.681 0 1.3-.273 1.75-.715C6.7 6.727 7.319 7 8 7s1.3-.273 1.75-.715A2.5 2.5 0 1 0 11.5 2h-7a2.5 2.5 0 0 0 0 5ZM6.25 8.097A3.986 3.986 0 0 1 4.5 8.5c-.53 0-1.037-.103-1.5-.29v4.29h-.25a.75.75 0 0 0 0 1.5h.5a.754.754 0 0 0 .138-.013A.5.5 0 0 0 3.5 14H6a.5.5 0 0 0 .5-.5v-3A.5.5 0 0 1 7 10h2a.5.5 0 0 1 .5.5v3a.5.5 0 0 0 .5.5h2.5a.5.5 0 0 0 .112-.013c.045.009.09.013.138.013h.5a.75.75 0 1 0 0-1.5H13V8.21c-.463.187-.97.29-1.5.29a3.986 3.986 0 0 1-1.75-.403A3.986 3.986 0 0 1 8 8.5a3.986 3.986 0 0 1-1.75-.403Z\"/>",
        Car: "<path d=\"M2.908 2.067A.978.978 0 0 0 2 3.05V8h6V3.05a.978.978 0 0 0-.908-.983 32.481 32.481 0 0 0-4.184 0ZM12.919 4.722A.98.98 0 0 0 11.968 4H10a1 1 0 0 0-1 1v6.268A2 2 0 0 1 12 13h1a.977.977 0 0 0 .985-1 31.99 31.99 0 0 0-1.066-7.278Z\"/><path d=\"M11 13a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM2 12V9h6v3a1 1 0 0 1-1 1 2 2 0 1 0-4 0 1 1 0 0 1-1-1Z\"/><path d=\"M6 13a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z\"/>",
        List: "<path d=\"M3 4.75a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM6.25 3a.75.75 0 0 0 0 1.5h7a.75.75 0 0 0 0-1.5h-7ZM6.25 7.25a.75.75 0 0 0 0 1.5h7a.75.75 0 0 0 0-1.5h-7ZM6.25 11.5a.75.75 0 0 0 0 1.5h7a.75.75 0 0 0 0-1.5h-7ZM4 12.25a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM3 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z\"/>",
        Gift: "<path fill-rule=\"evenodd\" d=\"M3.75 3.5c0 .563.186 1.082.5 1.5H2a1 1 0 0 0 0 2h5.25V5h1.5v2H14a1 1 0 1 0 0-2h-2.25A2.5 2.5 0 0 0 8 1.714 2.5 2.5 0 0 0 3.75 3.5Zm3.499 0v-.038A1 1 0 1 0 6.25 4.5h1l-.001-1Zm2.5-1a1 1 0 0 0-1 .962l.001.038v1h.999a1 1 0 0 0 0-2Z\" clip-rule=\"evenodd\"/><path d=\"M7.25 8.5H2V12a2 2 0 0 0 2 2h3.25V8.5ZM8.75 14V8.5H14V12a2 2 0 0 1-2 2H8.75Z\"/>",
        Headphones: "<path fill-rule=\"evenodd\" d=\"M12.95 3.05a7 7 0 1 0-9.9 9.9 7 7 0 0 0 9.9-9.9Zm-7.262-.042a5.516 5.516 0 0 1 4.624 0L8.698 5.082a3.016 3.016 0 0 0-1.396 0L5.688 3.008Zm-2.68 2.68a5.516 5.516 0 0 0 0 4.624l2.074-1.614a3.015 3.015 0 0 1 0-1.396L3.008 5.688Zm2.68 7.304 1.614-2.074c.458.11.938.11 1.396 0l1.614 2.074a5.516 5.516 0 0 1-4.624 0Zm7.304-2.68a5.516 5.516 0 0 0 0-4.624l-2.074 1.614c.11.458.11.938 0 1.396l2.074 1.614ZM6.94 6.939a1.5 1.5 0 1 1 2.122 2.122 1.5 1.5 0 0 1-2.122-2.122Z\" clip-rule=\"evenodd\"/>",
        Discuss: "<path d=\"M1 8.849c0 1 .738 1.851 1.734 1.947L3 10.82v2.429a.75.75 0 0 0 1.28.53l1.82-1.82A3.484 3.484 0 0 1 5.5 10V9A3.5 3.5 0 0 1 9 5.5h4V4.151c0-1-.739-1.851-1.734-1.947a44.539 44.539 0 0 0-8.532 0C1.738 2.3 1 3.151 1 4.151V8.85Z\"/><path d=\"M7 9a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-.25v1.25a.75.75 0 0 1-1.28.53L9.69 12H9a2 2 0 0 1-2-2V9Z\"/>",
        Message: "<path fill-rule=\"evenodd\" d=\"M1 8.74c0 .983.713 1.825 1.69 1.943.904.108 1.817.19 2.737.243.363.02.688.231.85.556l1.052 2.103a.75.75 0 0 0 1.342 0l1.052-2.103c.162-.325.487-.535.85-.556.92-.053 1.833-.134 2.738-.243.976-.118 1.689-.96 1.689-1.942V4.259c0-.982-.713-1.824-1.69-1.942a44.45 44.45 0 0 0-10.62 0C1.712 2.435 1 3.277 1 4.26v4.482Zm3-3.49a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5A.75.75 0 0 1 4 5.25ZM4.75 7a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 0-1.5h-2.5Z\" clip-rule=\"evenodd\"/>",
        Bell: "<path fill-rule=\"evenodd\" d=\"M12 5a4 4 0 0 0-8 0v2.379a1.5 1.5 0 0 1-.44 1.06L2.294 9.707a1 1 0 0 0-.293.707V11a1 1 0 0 0 1 1h2a3 3 0 1 0 6 0h2a1 1 0 0 0 1-1v-.586a1 1 0 0 0-.293-.707L12.44 8.44A1.5 1.5 0 0 1 12 7.38V5Zm-5.5 7a1.5 1.5 0 0 0 3 0h-3Z\" clip-rule=\"evenodd\"/>",
        User: "<path d=\"M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12.735 14c.618 0 1.093-.561.872-1.139a6.002 6.002 0 0 0-11.215 0c-.22.578.254 1.139.872 1.139h9.47Z\"/>",
        Clock: "<path fill-rule=\"evenodd\" d=\"M1 8a7 7 0 1 1 14 0A7 7 0 0 1 1 8Zm7.75-4.25a.75.75 0 0 0-1.5 0V8c0 .414.336.75.75.75h3.25a.75.75 0 0 0 0-1.5h-2.5v-3.5Z\" clip-rule=\"evenodd\"/>",
        Plant: "<path fill-rule=\"evenodd\" d=\"M11 3.5v2.257c0 .597.237 1.17.659 1.591l2.733 2.733c.39.39.608.918.608 1.469a2.04 2.04 0 0 1-1.702 2.024C11.573 13.854 9.803 14 8 14s-3.573-.146-5.298-.426A2.04 2.04 0 0 1 1 11.55c0-.551.219-1.08.608-1.47l2.733-2.732A2.25 2.25 0 0 0 5 5.758V3.5h-.25a.75.75 0 0 1 0-1.5h6.5a.75.75 0 0 1 0 1.5H11ZM6.5 5.757V3.5h3v2.257a3.75 3.75 0 0 0 1.098 2.652l.158.158a3.36 3.36 0 0 0-.075.034c-.424.2-.916.194-1.335-.016l-1.19-.595a4.943 4.943 0 0 0-2.07-.52A3.75 3.75 0 0 0 6.5 5.757Z\" clip-rule=\"evenodd\"/>",
        Palette: "<path fill-rule=\"evenodd\" d=\"M2 3a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v8.5a2.5 2.5 0 0 1-5 0V3Zm3.25 8.5a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z\" clip-rule=\"evenodd\"/><path d=\"m8.5 11.035 3.778-3.778a1 1 0 0 0 0-1.414l-2.122-2.121a1 1 0 0 0-1.414 0l-.242.242v7.07ZM7.656 14H13a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-.344l-5 5Z\"/>",
        Sparkle: "<path fill-rule=\"evenodd\" d=\"M5 4a.75.75 0 0 1 .738.616l.252 1.388A1.25 1.25 0 0 0 6.996 7.01l1.388.252a.75.75 0 0 1 0 1.476l-1.388.252A1.25 1.25 0 0 0 5.99 9.996l-.252 1.388a.75.75 0 0 1-1.476 0L4.01 9.996A1.25 1.25 0 0 0 3.004 8.99l-1.388-.252a.75.75 0 0 1 0-1.476l1.388-.252A1.25 1.25 0 0 0 4.01 6.004l.252-1.388A.75.75 0 0 1 5 4ZM12 1a.75.75 0 0 1 .721.544l.195.682c.118.415.443.74.858.858l.682.195a.75.75 0 0 1 0 1.442l-.682.195a1.25 1.25 0 0 0-.858.858l-.195.682a.75.75 0 0 1-1.442 0l-.195-.682a1.25 1.25 0 0 0-.858-.858l-.682-.195a.75.75 0 0 1 0-1.442l.682-.195a1.25 1.25 0 0 0 .858-.858l.195-.682A.75.75 0 0 1 12 1ZM10 11a.75.75 0 0 1 .728.568.968.968 0 0 0 .704.704.75.75 0 0 1 0 1.456.968.968 0 0 0-.704.704.75.75 0 0 1-1.456 0 .968.968 0 0 0-.704-.704.75.75 0 0 1 0-1.456.968.968 0 0 0 .704-.704A.75.75 0 0 1 10 11Z\" clip-rule=\"evenodd\"/>",
        ChartPie: "<path d=\"M13.975 6.5c.028.276-.199.5-.475.5h-4a.5.5 0 0 1-.5-.5v-4c0-.276.225-.503.5-.475A5.002 5.002 0 0 1 13.974 6.5Z\"/><path d=\"M6.5 4.025c.276-.028.5.199.5.475v4a.5.5 0 0 0 .5.5h4c.276 0 .503.225.475.5a5 5 0 1 1-5.474-5.475Z\"/>",
        Magic: "<path fill-rule=\"evenodd\" d=\"M9.58 1.077a.75.75 0 0 1 .405.82L9.165 6h4.085a.75.75 0 0 1 .567 1.241l-6.5 7.5a.75.75 0 0 1-1.302-.638L6.835 10H2.75a.75.75 0 0 1-.567-1.241l6.5-7.5a.75.75 0 0 1 .897-.182Z\" clip-rule=\"evenodd\"/>",
        GridFour: "<path d=\"M1 4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4ZM10 5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V5ZM4 10a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-1a1 1 0 0 0-1-1H4Z\"/>",
        ChartCircle: "<path fill-rule=\"evenodd\" d=\"M15 4a3.001 3.001 0 0 1-2.25 2.905V8.5a.75.75 0 0 1-.22.53l-.5.5a.75.75 0 0 1-1.06 0l-.72-.72-4.677 4.678A1.75 1.75 0 0 1 4.336 14h-.672a.25.25 0 0 0-.177.073l-.707.707a.75.75 0 0 1-1.06 0l-.5-.5a.75.75 0 0 1 0-1.06l.707-.707A.25.25 0 0 0 2 12.336v-.672c0-.464.184-.909.513-1.237L7.189 5.75l-.72-.72a.75.75 0 0 1 0-1.06l.5-.5a.75.75 0 0 1 .531-.22h1.595A3.001 3.001 0 0 1 15 4ZM9.19 7.75l-.94-.94-4.677 4.678a.25.25 0 0 0-.073.176v.672c0 .058-.003.115-.009.173a1.74 1.74 0 0 1 .173-.009h.672a.25.25 0 0 0 .177-.073L9.189 7.75Z\" clip-rule=\"evenodd\"/>",
        Earth: "<path fill-rule=\"evenodd\" d=\"M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1ZM5.657 3.023a5.5 5.5 0 1 0 7.584 3.304l-.947-.63a.431.431 0 0 0-.544.053.431.431 0 0 1-.544.054l-.467-.312a.475.475 0 0 0-.689.608l.226.453a2.119 2.119 0 0 1 0 1.894L10.1 8.8a.947.947 0 0 0-.1.424v.11a2 2 0 0 1-.4 1.2L8.8 11.6A1 1 0 0 1 7 11v-.382a1 1 0 0 0-.553-.894l-.422-.212A1.854 1.854 0 0 1 6.855 6h.707a.438.438 0 1 0-.107-.864l-.835.209a1.129 1.129 0 0 1-1.305-1.553l.342-.77Z\" clip-rule=\"evenodd\"/>",
        Typhoon: "<path fill-rule=\"evenodd\" d=\"M2.25 6.665c.969.56 2.157.396 2.94-.323l.359.207c.34.196.777.02.97-.322.19-.337.115-.784-.22-.977l-.359-.207a2.501 2.501 0 1 0-3.69 1.622ZM4.364 5a1 1 0 1 1-1.732-1 1 1 0 0 1 1.732 1ZM8.903 5.465a2.75 2.75 0 0 0-1.775 1.893l-.375 1.398-1.563.902a2.501 2.501 0 1 0 .75 1.3L14.7 5.9a.75.75 0 0 0-.18-1.374l-.782-.21a2.75 2.75 0 0 0-1.593.052L8.903 5.465ZM4.365 11a1 1 0 1 1-1.732 1 1 1 0 0 1 1.732-1Z\" clip-rule=\"evenodd\"/><path d=\"M8.892 10.408c-.052.03-.047.108.011.128l3.243 1.097a2.75 2.75 0 0 0 1.593.05l.781-.208a.75.75 0 0 0 .18-1.374l-2.137-1.235a1 1 0 0 0-1 0l-2.67 1.542Z\"/>",
        PuzzlePiece: "<path d=\"M9 3.889c0-.273.188-.502.417-.65.355-.229.583-.587.583-.989C10 1.56 9.328 1 8.5 1S7 1.56 7 2.25c0 .41.237.774.603 1.002.22.137.397.355.397.613 0 .331-.275.596-.605.579-.744-.04-1.482-.1-2.214-.18a.75.75 0 0 0-.83.81c.067.764.111 1.535.133 2.312A.6.6 0 0 1 3.882 8c-.268 0-.495-.185-.64-.412C3.015 7.231 2.655 7 2.25 7 1.56 7 1 7.672 1 8.5S1.56 10 2.25 10c.404 0 .764-.23.993-.588.144-.227.37-.412.64-.412a.6.6 0 0 1 .601.614 39.338 39.338 0 0 1-.231 3.3.75.75 0 0 0 .661.829c.826.093 1.66.161 2.5.204A.56.56 0 0 0 8 13.386c0-.271-.187-.499-.415-.645C7.23 12.512 7 12.153 7 11.75c0-.69.672-1.25 1.5-1.25s1.5.56 1.5 1.25c0 .403-.23.762-.585.99-.228.147-.415.375-.415.646v.11c0 .278.223.504.5.504 1.196 0 2.381-.052 3.552-.154a.75.75 0 0 0 .68-.661c.135-1.177.22-2.37.253-3.574a.597.597 0 0 0-.6-.611c-.27 0-.498.187-.644.415-.229.356-.588.585-.991.585-.69 0-1.25-.672-1.25-1.5S11.06 7 11.75 7c.403 0 .762.23.99.585.147.228.375.415.646.415a.597.597 0 0 0 .599-.61 40.914 40.914 0 0 0-.132-2.365.75.75 0 0 0-.815-.684A39.51 39.51 0 0 1 9.5 4.5a.501.501 0 0 1-.5-.503v-.108Z\"/>",
        SlidersHorizontal: "<path d=\"M6.5 2.25a.75.75 0 0 0-1.5 0v3a.75.75 0 0 0 1.5 0V4.5h6.75a.75.75 0 0 0 0-1.5H6.5v-.75ZM11 6.5a.75.75 0 0 0-1.5 0v3a.75.75 0 0 0 1.5 0v-.75h2.25a.75.75 0 0 0 0-1.5H11V6.5ZM5.75 10a.75.75 0 0 1 .75.75v.75h6.75a.75.75 0 0 1 0 1.5H6.5v.75a.75.75 0 0 1-1.5 0v-3a.75.75 0 0 1 .75-.75ZM2.75 7.25H8.5v1.5H2.75a.75.75 0 0 1 0-1.5ZM4 3H2.75a.75.75 0 0 0 0 1.5H4V3ZM2.75 11.5H4V13H2.75a.75.75 0 0 1 0-1.5Z\"/>",
        House: "<path d=\"M10.536 3.444a.75.75 0 0 0-.571-1.387L3.5 4.719V3.75a.75.75 0 0 0-1.5 0v1.586l-.535.22A.75.75 0 0 0 2 6.958V12.5h-.25a.75.75 0 0 0 0 1.5H4a1 1 0 0 0 1-1v-1a1 1 0 1 1 2 0v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V3.664l.536-.22ZM11.829 5.802a.75.75 0 0 0-.333.623V8.5c0 .027.001.053.004.08V13a1 1 0 0 0 1 1h.5a1 1 0 0 0 1-1V7.957a.75.75 0 0 0 .535-1.4l-2.004-.826a.75.75 0 0 0-.703.07Z\"/>",
        Globe: "<path fill-rule=\"evenodd\" d=\"M3.757 4.5c.18.217.376.42.586.608.153-.61.354-1.175.596-1.678A5.53 5.53 0 0 0 3.757 4.5ZM8 1a6.994 6.994 0 0 0-7 7 7 7 0 1 0 7-7Zm0 1.5c-.476 0-1.091.386-1.633 1.427-.293.564-.531 1.267-.683 2.063A5.48 5.48 0 0 0 8 6.5a5.48 5.48 0 0 0 2.316-.51c-.152-.796-.39-1.499-.683-2.063C9.09 2.886 8.476 2.5 8 2.5Zm3.657 2.608a8.823 8.823 0 0 0-.596-1.678c.444.298.842.659 1.182 1.07-.18.217-.376.42-.586.608Zm-1.166 2.436A6.983 6.983 0 0 1 8 8a6.983 6.983 0 0 1-2.49-.456 10.703 10.703 0 0 0 .202 2.6c.72.231 1.49.356 2.288.356.798 0 1.568-.125 2.29-.356a10.705 10.705 0 0 0 .2-2.6Zm1.433 1.85a12.652 12.652 0 0 0 .018-2.609c.405-.276.78-.594 1.117-.947a5.48 5.48 0 0 1 .44 2.262 7.536 7.536 0 0 1-1.575 1.293Zm-2.172 2.435a9.046 9.046 0 0 1-3.504 0c.039.084.078.166.12.244C6.907 13.114 7.523 13.5 8 13.5s1.091-.386 1.633-1.427c.04-.078.08-.16.12-.244Zm1.31.74a8.5 8.5 0 0 0 .492-1.298c.457-.197.893-.43 1.307-.696a5.526 5.526 0 0 1-1.8 1.995Zm-6.123 0a8.507 8.507 0 0 1-.493-1.298 8.985 8.985 0 0 1-1.307-.696 5.526 5.526 0 0 0 1.8 1.995ZM2.5 8.1c.463.5.993.935 1.575 1.293a12.652 12.652 0 0 1-.018-2.608 7.037 7.037 0 0 1-1.117-.947 5.48 5.48 0 0 0-.44 2.262Z\" clip-rule=\"evenodd\"/>",
        ChevronDown: "<path fill-rule=\"evenodd\" d=\"M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z\" clip-rule=\"evenodd\"/>",
        Book: "<path d=\"M7.25 3.688a8.035 8.035 0 0 0-4.872-.523A.48.48 0 0 0 2 3.64v7.994c0 .345.342.588.679.512a6.02 6.02 0 0 1 4.571.81V3.688ZM8.75 12.956a6.02 6.02 0 0 1 4.571-.81c.337.075.679-.167.679-.512V3.64a.48.48 0 0 0-.378-.475 8.034 8.034 0 0 0-4.872.523v9.268Z\"/>",
        Phone: "<path d=\"M7.25 11.5a.75.75 0 0 0 0 1.5h1.5a.75.75 0 0 0 0-1.5h-1.5Z\"/><path fill-rule=\"evenodd\" d=\"M6 1a2.5 2.5 0 0 0-2.5 2.5v9A2.5 2.5 0 0 0 6 15h4a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 10 1H6Zm4 1.5h-.5V3a.5.5 0 0 1-.5.5H7a.5.5 0 0 1-.5-.5v-.5H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1Z\" clip-rule=\"evenodd\"/>",
        ArrowClockwise: "<path fill-rule=\"evenodd\" d=\"M13.836 2.477a.75.75 0 0 1 .75.75v3.182a.75.75 0 0 1-.75.75h-3.182a.75.75 0 0 1 0-1.5h1.37l-.84-.841a4.5 4.5 0 0 0-7.08.932.75.75 0 0 1-1.3-.75 6 6 0 0 1 9.44-1.242l.842.84V3.227a.75.75 0 0 1 .75-.75Zm-.911 7.5A.75.75 0 0 1 13.199 11a6 6 0 0 1-9.44 1.241l-.84-.84v1.371a.75.75 0 0 1-1.5 0V9.591a.75.75 0 0 1 .75-.75H5.35a.75.75 0 0 1 0 1.5H3.98l.841.841a4.5 4.5 0 0 0 7.08-.932.75.75 0 0 1 1.025-.273Z\" clip-rule=\"evenodd\"/>",
        CheckCircle: "<path fill-rule=\"evenodd\" d=\"M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14Zm3.844-8.791a.75.75 0 0 0-1.188-.918l-3.7 4.79-1.649-1.833a.75.75 0 1 0-1.114 1.004l2.25 2.5a.75.75 0 0 0 1.15-.043l4.25-5.5Z\" clip-rule=\"evenodd\"/>",
        Cross: "<path d=\"M5.28 4.22a.75.75 0 0 0-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 1 0 1.06 1.06L8 9.06l2.72 2.72a.75.75 0 1 0 1.06-1.06L9.06 8l2.72-2.72a.75.75 0 0 0-1.06-1.06L8 6.94 5.28 4.22Z\"/>",
        Package: "<path fill-rule=\"evenodd\" d=\"M5 4a3 3 0 0 1 6 0v1h.643a1.5 1.5 0 0 1 1.492 1.35l.7 7A1.5 1.5 0 0 1 12.342 15H3.657a1.5 1.5 0 0 1-1.492-1.65l.7-7A1.5 1.5 0 0 1 4.357 5H5V4Zm4.5 0v1h-3V4a1.5 1.5 0 0 1 3 0Zm-3 3.75a.75.75 0 0 0-1.5 0v1a3 3 0 1 0 6 0v-1a.75.75 0 0 0-1.5 0v1a1.5 1.5 0 1 1-3 0v-1Z\" clip-rule=\"evenodd\"/>",
        Funnel: "<path d=\"M14 2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2.172a2 2 0 0 0 .586 1.414l2.828 2.828A2 2 0 0 1 6 9.828v4.363a.5.5 0 0 0 .724.447l2.17-1.085A2 2 0 0 0 10 11.763V9.829a2 2 0 0 1 .586-1.414l2.828-2.828A2 2 0 0 0 14 4.172V2Z\"/>",
        DotsThreeCircle: "<path fill-rule=\"evenodd\" d=\"M15 8A7 7 0 1 1 1 8a7 7 0 0 1 14 0ZM8 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM5.5 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm6 1a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z\" clip-rule=\"evenodd\"/>",
    });

    const MINI_ICONS = Object.freeze({
        OutlineHome: "<path fill-rule=\"evenodd\" d=\"M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6H3a1 1 0 0 1-.707-1.707l7-7Z\" clip-rule=\"evenodd\"/>",
        OutlineContentManager: "<path fill-rule=\"evenodd\" d=\"M4.25 2A2.25 2.25 0 0 0 2 4.25v2.5A2.25 2.25 0 0 0 4.25 9h2.5A2.25 2.25 0 0 0 9 6.75v-2.5A2.25 2.25 0 0 0 6.75 2h-2.5Zm0 9A2.25 2.25 0 0 0 2 13.25v2.5A2.25 2.25 0 0 0 4.25 18h2.5A2.25 2.25 0 0 0 9 15.75v-2.5A2.25 2.25 0 0 0 6.75 11h-2.5Zm9-9A2.25 2.25 0 0 0 11 4.25v2.5A2.25 2.25 0 0 0 13.25 9h2.5A2.25 2.25 0 0 0 18 6.75v-2.5A2.25 2.25 0 0 0 15.75 2h-2.5Zm0 9A2.25 2.25 0 0 0 11 13.25v2.5A2.25 2.25 0 0 0 13.25 18h2.5A2.25 2.25 0 0 0 18 15.75v-2.5A2.25 2.25 0 0 0 15.75 11h-2.5Z\" clip-rule=\"evenodd\"/>",
        OutlineMediaLibrary: "<path fill-rule=\"evenodd\" d=\"M1 5.25A2.25 2.25 0 0 1 3.25 3h13.5A2.25 2.25 0 0 1 19 5.25v9.5A2.25 2.25 0 0 1 16.75 17H3.25A2.25 2.25 0 0 1 1 14.75v-9.5Zm1.5 5.81v3.69c0 .414.336.75.75.75h13.5a.75.75 0 0 0 .75-.75v-2.69l-2.22-2.219a.75.75 0 0 0-1.06 0l-1.91 1.909.47.47a.75.75 0 1 1-1.06 1.06L6.53 8.091a.75.75 0 0 0-1.06 0l-2.97 2.97ZM12 7a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z\" clip-rule=\"evenodd\"/>",
        OutlineRefresh: "<path fill-rule=\"evenodd\" d=\"M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v4.242a.75.75 0 0 0 1.5 0v-2.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39Zm1.23-3.723a.75.75 0 0 0 .219-.53V2.929a.75.75 0 0 0-1.5 0V5.36l-.31-.31A7 7 0 0 0 3.239 8.188a.75.75 0 1 0 1.448.389A5.5 5.5 0 0 1 13.89 6.11l.311.31h-2.432a.75.75 0 0 0 0 1.5h4.243a.75.75 0 0 0 .53-.219Z\" clip-rule=\"evenodd\"/>",
        Earth: "<path fill-rule=\"evenodd\" d=\"M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-1.503.204A6.5 6.5 0 1 1 7.95 3.83L6.927 5.62a1.453 1.453 0 0 0 1.91 2.02l.175-.087a.5.5 0 0 1 .224-.053h.146a.5.5 0 0 1 .447.724l-.028.055a.4.4 0 0 1-.357.221h-.502a2.26 2.26 0 0 0-1.88 1.006l-.044.066a2.099 2.099 0 0 0 1.085 3.156.58.58 0 0 1 .397.547v1.05a1.175 1.175 0 0 0 2.093.734l1.611-2.014c.192-.24.296-.536.296-.842 0-.316.128-.624.353-.85a1.363 1.363 0 0 0 .173-1.716l-.464-.696a.369.369 0 0 1 .527-.499l.343.257c.316.237.738.275 1.091.098a.586.586 0 0 1 .677.11l1.297 1.297Z\" clip-rule=\"evenodd\"/>",
        Cross: "<path d=\"M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z\"/>",
        CheckCircle: "<path fill-rule=\"evenodd\" d=\"M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z\" clip-rule=\"evenodd\"/>",
        ArrowClockwise: "<path fill-rule=\"evenodd\" d=\"M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v4.242a.75.75 0 0 0 1.5 0v-2.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39Zm1.23-3.723a.75.75 0 0 0 .219-.53V2.929a.75.75 0 0 0-1.5 0V5.36l-.31-.31A7 7 0 0 0 3.239 8.188a.75.75 0 1 0 1.448.389A5.5 5.5 0 0 1 13.89 6.11l.311.31h-2.432a.75.75 0 0 0 0 1.5h4.243a.75.75 0 0 0 .53-.219Z\" clip-rule=\"evenodd\"/>",
    });

    function createIcon(name, size = 16) {
        const icons = size === 20 ? MINI_ICONS : ICONS;
        if (!Object.prototype.hasOwnProperty.call(icons, name)) return null;
        const dimension = size === 20 ? 20 : 16;
        const icon = document.createElement('span');
        icon.className = 'tm-ds-icon';
        icon.setAttribute('data-tm-ds', '');
        icon.setAttribute('aria-hidden', 'true');
        icon.setAttribute('data-tm-icon-size', String(dimension));
        icon.innerHTML = `<svg viewBox="0 0 ${dimension} ${dimension}" focusable="false" xmlns="http://www.w3.org/2000/svg" fill="currentColor">${icons[name]}</svg>`;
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
        const icon = createIcon(tone === 'error' ? 'Cross' : tone === 'warning' ? 'ArrowClockwise' : 'CheckCircle', 20);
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
            --tm-ds-icon-size:16px;
            --tm-ds-icon-mini-size:20px;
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
            flex:0 0 auto;color:var(--tm-ds-success700);width:var(--tm-ds-icon-mini-size);height:var(--tm-ds-icon-mini-size)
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
        :where([data-tm-ds]) .tm-ds-icon-button:where(:has(> .tm-ds-icon[data-tm-icon-size="20"])){
            padding:calc(var(--tm-ds-icon-button-padding) - 2px)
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
        .tm-ds-icon[data-tm-ds][data-tm-icon-size="20"]{
            --tm-ds-icon-size:var(--tm-ds-icon-mini-size)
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
