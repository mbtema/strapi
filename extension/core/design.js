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
    const ICONS = Object.freeze({
        OutlineHome: "<path d=\"M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z\"/>",
        OutlineContentManager: "<path d=\"M120,56v48a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40h48A16,16,0,0,1,120,56Zm80-16H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm-96,96H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm96,0H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Z\"/>",
        OutlineMediaLibrary: "<path d=\"M208,32H80A16,16,0,0,0,64,48V64H48A16,16,0,0,0,32,80V208a16,16,0,0,0,16,16H176a16,16,0,0,0,16-16V192h16a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM80,48H208v69.38l-16.7-16.7a16,16,0,0,0-22.62,0L93.37,176H80Zm96,160H48V80H64v96a16,16,0,0,0,16,16h96ZM104,88a16,16,0,1,1,16,16A16,16,0,0,1,104,88Z\"/>",
        OutlineRefresh: "<path d=\"M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1-5.66-13.66l17-17-10.55-9.65-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,1,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60l10.93,10L226.34,50.3A8,8,0,0,1,240,56Z\"/>",
        Archive: "<path d=\"M224,48H32A16,16,0,0,0,16,64V88a16,16,0,0,0,16,16v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V104a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48Zm-72,96H104a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Zm72-56H32V64H224V88Z\"/>",
        Stack: "<path d=\"M220,169.09l-92,53.65L36,169.09A8,8,0,0,0,28,182.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,169.09Z\"/><path d=\"M220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09Z\"/><path d=\"M28,86.91l96,56a8,8,0,0,0,8.06,0l96-56a8,8,0,0,0,0-13.82l-96-56a8,8,0,0,0-8.06,0l-96,56a8,8,0,0,0,0,13.82Z\"/>",
        Folder: "<path d=\"M216,72H131.31L104,44.69A15.88,15.88,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.41,15.41,0,0,0,39.39,216h177.5A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM40,56H92.69l16,16H40Z\"/>",
        PriceTag: "<path d=\"M243.31,136,144,36.69A15.86,15.86,0,0,0,132.69,32H40a8,8,0,0,0-8,8v92.69A15.86,15.86,0,0,0,36.69,144L136,243.31a16,16,0,0,0,22.63,0l84.68-84.68a16,16,0,0,0,0-22.63ZM84,96A12,12,0,1,1,96,84,12,12,0,0,1,84,96Z\"/>",
        File: "<path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,176H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm-8-56V44l44,44Z\"/>",
        PinMap: "<path d=\"M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z\"/>",
        Store: "<path d=\"M231.69,93.81,217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.81A7.94,7.94,0,0,0,24,96v16a40,40,0,0,0,16,32v72a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V144a40,40,0,0,0,16-32V96A7.94,7.94,0,0,0,231.69,93.81ZM88,112a24,24,0,0,1-35.12,21.26,7.88,7.88,0,0,0-1.82-1.06A24,24,0,0,1,40,112v-8H88Zm64,0a24,24,0,0,1-48,0v-8h48Zm64,0a24,24,0,0,1-11.07,20.2,8.08,8.08,0,0,0-1.8,1.05A24,24,0,0,1,168,112v-8h48Z\"/>",
        Car: "<path d=\"M255.43,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A8.13,8.13,0,0,0,255.43,117ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208ZM32,136V72H176v64Zm160,72a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm0-96V88h34.58l9.6,24Z\"/>",
        List: "<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM68,188a12,12,0,1,1,12-12A12,12,0,0,1,68,188Zm0-48a12,12,0,1,1,12-12A12,12,0,0,1,68,140Zm0-48A12,12,0,1,1,80,80,12,12,0,0,1,68,92Zm124,92H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Zm0-48H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Zm0-48H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Z\"/>",
        Gift: "<path d=\"M216,72H180.92c.39-.33.79-.65,1.17-1A29.53,29.53,0,0,0,192,49.57,32.62,32.62,0,0,0,158.44,16,29.53,29.53,0,0,0,137,25.91a54.94,54.94,0,0,0-9,14.48,54.94,54.94,0,0,0-9-14.48A29.53,29.53,0,0,0,97.56,16,32.62,32.62,0,0,0,64,49.57,29.53,29.53,0,0,0,73.91,71c.38.33.78.65,1.17,1H40A16,16,0,0,0,24,88v32a16,16,0,0,0,16,16v64a16,16,0,0,0,16,16h60a4,4,0,0,0,4-4V120H40V88h80v32h16V88h80v32H136v92a4,4,0,0,0,4,4h60a16,16,0,0,0,16-16V136a16,16,0,0,0,16-16V88A16,16,0,0,0,216,72ZM84.51,59a13.69,13.69,0,0,1-4.5-10A16.62,16.62,0,0,1,96.59,32h.49a13.69,13.69,0,0,1,10,4.5c8.39,9.48,11.35,25.2,12.39,34.92C109.71,70.39,94,67.43,84.51,59Zm87,0c-9.49,8.4-25.24,11.36-35,12.4C137.7,60.89,141,45.5,149,36.51a13.69,13.69,0,0,1,10-4.5h.49A16.62,16.62,0,0,1,176,49.08,13.69,13.69,0,0,1,171.49,59Z\"/>",
        Headphones: "<path d=\"M232,128v56a24,24,0,0,1-24,24H192a24,24,0,0,1-24-24V144a24,24,0,0,1,24-24h23.65a87.71,87.71,0,0,0-87-80H128a88,88,0,0,0-87.64,80H64a24,24,0,0,1,24,24v40a24,24,0,0,1-24,24H48a24,24,0,0,1-24-24V128A104.11,104.11,0,0,1,201.89,54.66,103.41,103.41,0,0,1,232,128Z\"/>",
        Discuss: "<path d=\"M232,96a16,16,0,0,0-16-16H184V48a16,16,0,0,0-16-16H40A16,16,0,0,0,24,48V176a8,8,0,0,0,13,6.22L72,154V184a16,16,0,0,0,16,16h93.59L219,230.22a8,8,0,0,0,5,1.78,8,8,0,0,0,8-8Zm-42.55,89.78a8,8,0,0,0-5-1.78H88V152h80a16,16,0,0,0,16-16V96h32V207.25Z\"/>",
        Message: "<path d=\"M216,48H40A16,16,0,0,0,24,64V224a15.84,15.84,0,0,0,9.25,14.5A16.05,16.05,0,0,0,40,240a15.89,15.89,0,0,0,10.25-3.78l.09-.07L83,208H216a16,16,0,0,0,16-16V64A16,16,0,0,0,216,48ZM160,152H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Z\"/>",
        Bell: "<path d=\"M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216Z\"/>",
        User: "<path d=\"M230.93,220a8,8,0,0,1-6.93,4H32a8,8,0,0,1-6.92-12c15.23-26.33,38.7-45.21,66.09-54.16a72,72,0,1,1,73.66,0c27.39,8.95,50.86,27.83,66.09,54.16A8,8,0,0,1,230.93,220Z\"/>",
        Clock: "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm56,112H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48a8,8,0,0,1,0,16Z\"/>",
        Plant: "<path d=\"M205.41,159.07a60.9,60.9,0,0,1-31.83,8.86,71.71,71.71,0,0,1-27.36-5.66A55.55,55.55,0,0,0,136,194.51V224a8,8,0,0,1-8.53,8,8.18,8.18,0,0,1-7.47-8.25V211.31L81.38,172.69A52.5,52.5,0,0,1,63.44,176a45.82,45.82,0,0,1-23.92-6.67C17.73,156.09,6,125.62,8.27,87.79a8,8,0,0,1,7.52-7.52c37.83-2.23,68.3,9.46,81.5,31.25A46,46,0,0,1,103.74,140a4,4,0,0,1-6.89,2.43l-19.2-20.1a8,8,0,0,0-11.31,11.31l53.88,55.25c.06-.78.13-1.56.21-2.33a68.56,68.56,0,0,1,18.64-39.46l50.59-53.46a8,8,0,0,0-11.31-11.32l-49,51.82a4,4,0,0,1-6.78-1.74c-4.74-17.48-2.65-34.88,6.4-49.82,17.86-29.48,59.42-45.26,111.18-42.22a8,8,0,0,1,7.52,7.52C250.67,99.65,234.89,141.21,205.41,159.07Z\"/>",
        Palette: "<path d=\"M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,43,26.58,79.06,69.36,94.17A32,32,0,0,0,136,192a16,16,0,0,1,16-16h46.21a31.81,31.81,0,0,0,31.2-24.88,104.43,104.43,0,0,0,2.59-24A103.28,103.28,0,0,0,200.77,53.89ZM84,168a12,12,0,1,1,12-12A12,12,0,0,1,84,168Zm0-56a12,12,0,1,1,12-12A12,12,0,0,1,84,112Zm44-24a12,12,0,1,1,12-12A12,12,0,0,1,128,88Zm44,24a12,12,0,1,1,12-12A12,12,0,0,1,172,112Z\"/>",
        Sparkle: "<path d=\"M208,144a15.78,15.78,0,0,1-10.42,14.94L146,178l-19,51.62a15.92,15.92,0,0,1-29.88,0L78,178l-51.62-19a15.92,15.92,0,0,1,0-29.88L78,110l19-51.62a15.92,15.92,0,0,1,29.88,0L146,110l51.62,19A15.78,15.78,0,0,1,208,144ZM152,48h16V64a8,8,0,0,0,16,0V48h16a8,8,0,0,0,0-16H184V16a8,8,0,0,0-16,0V32H152a8,8,0,0,0,0,16Zm88,32h-8V72a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16h8v8a8,8,0,0,0,16,0V96h8a8,8,0,0,0,0-16Z\"/>",
        ChartPie: "<path d=\"M100,116.43a8,8,0,0,0,4-6.93v-72A8,8,0,0,0,93.34,30,104.06,104.06,0,0,0,25.73,147a8,8,0,0,0,4.52,5.81,7.86,7.86,0,0,0,3.35.74,8,8,0,0,0,4-1.07ZM88,49.62v55.26L40.12,132.51C40,131,40,129.48,40,128A88.12,88.12,0,0,1,88,49.62ZM232,128A104,104,0,0,1,38.32,180.7a8,8,0,0,1,2.87-11L120,123.83V32a8,8,0,0,1,8-8,104.05,104.05,0,0,1,89.74,51.48c.11.16.21.32.31.49s.2.37.29.55A103.34,103.34,0,0,1,232,128Z\"/>",
        Magic: "<path d=\"M248,152a8,8,0,0,1-8,8H224v16a8,8,0,0,1-16,0V160H192a8,8,0,0,1,0-16h16V128a8,8,0,0,1,16,0v16h16A8,8,0,0,1,248,152ZM56,72H72V88a8,8,0,0,0,16,0V72h16a8,8,0,0,0,0-16H88V40a8,8,0,0,0-16,0V56H56a8,8,0,0,0,0,16ZM184,192h-8v-8a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16h8v8a8,8,0,0,0,16,0v-8h8a8,8,0,0,0,0-16ZM219.31,80,80,219.31a16,16,0,0,1-22.62,0L36.68,198.63a16,16,0,0,1,0-22.63L176,36.69a16,16,0,0,1,22.63,0l20.68,20.68A16,16,0,0,1,219.31,80ZM208,68.69,187.31,48l-32,32L176,100.69Z\"/>",
        GridFour: "<path d=\"M120,56v48a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40h48A16,16,0,0,1,120,56Zm80-16H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm-96,96H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm96,0H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Z\"/>",
        ChartCircle: "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM40,128a88.1,88.1,0,0,1,88-88V216A88.1,88.1,0,0,1,40,128Z\"/>",
        Earth: "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Z\"/>",
        Typhoon: "<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM197.2,176.87c-13.07,11.18-24.9,15.1-35.64,15.1-14.26,0-26.62-6.92-37.47-13-18.41-10.31-32.95-18.45-54.89.31a8,8,0,1,1-10.4-12.16c30.42-26,54.09-12.76,73.11-2.11,18.41,10.31,33,18.45,54.89-.31a8,8,0,0,1,10.4,12.16Zm0-44c-13.07,11.18-24.9,15.1-35.64,15.1-14.26,0-26.62-6.92-37.47-13-18.41-10.31-32.95-18.45-54.89.31a8,8,0,0,1-10.4-12.16c30.42-26,54.09-12.76,73.11-2.11,18.41,10.31,33,18.45,54.89-.31a8,8,0,1,1,10.4,12.16Zm0-44c-13.07,11.18-24.9,15.1-35.64,15.1-14.26,0-26.62-6.92-37.47-13-18.41-10.31-32.95-18.45-54.89.31A8,8,0,0,1,58.8,79.13c30.42-26,54.09-12.76,73.11-2.11,18.41,10.31,33,18.45,54.89-.31a8,8,0,1,1,10.4,12.16Z\"/>",
        PuzzlePiece: "<path d=\"M165.78,224H208a16,16,0,0,0,16-16V170.35A8,8,0,0,0,212.94,163a23.37,23.37,0,0,1-8.94,1.77c-13.23,0-24-11.1-24-24.73s10.77-24.73,24-24.73a23.37,23.37,0,0,1,8.94,1.77A8,8,0,0,0,224,109.65V72a16,16,0,0,0-16-16H171.78a35.36,35.36,0,0,0,.22-4,36,36,0,0,0-72,0,35.36,35.36,0,0,0,.22,4H64A16,16,0,0,0,48,72v32.22a35.36,35.36,0,0,0-4-.22,36,36,0,0,0,0,72,35.36,35.36,0,0,0,4-.22V208a16,16,0,0,0,16,16h42.22\"/>",
        SlidersHorizontal: "<path d=\"M32,80a8,8,0,0,1,8-8H77.17a28,28,0,0,1,53.66,0H216a8,8,0,0,1,0,16H130.83a28,28,0,0,1-53.66,0H40A8,8,0,0,1,32,80Zm184,88H194.83a28,28,0,0,0-53.66,0H40a8,8,0,0,0,0,16H141.17a28,28,0,0,0,53.66,0H216a8,8,0,0,0,0-16Z\"/>",
        House: "<path d=\"M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z\"/>",
        Globe: "<path d=\"M128,24h0A104,104,0,1,0,232,128,104.12,104.12,0,0,0,128,24Zm87.62,96H175.79C174,83.49,159.94,57.67,148.41,42.4A88.19,88.19,0,0,1,215.63,120ZM96.23,136h63.54c-2.31,41.61-22.23,67.11-31.77,77C118.45,203.1,98.54,177.6,96.23,136Zm0-16C98.54,78.39,118.46,52.89,128,43c9.55,9.93,29.46,35.43,31.77,77Zm52.18,93.6c11.53-15.27,25.56-41.09,27.38-77.6h39.84A88.19,88.19,0,0,1,148.41,213.6Z\"/>",
        ChevronDown: "<path d=\"M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,48,88H208a8,8,0,0,1,5.66,13.66Z\"/>",
        Book: "<path d=\"M240,56V200a8,8,0,0,1-8,8H160a24,24,0,0,0-24,23.94,7.9,7.9,0,0,1-5.12,7.55A8,8,0,0,1,120,232a24,24,0,0,0-24-24H24a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H88a32,32,0,0,1,32,32v87.73a8.17,8.17,0,0,0,7.47,8.25,8,8,0,0,0,8.53-8V80a32,32,0,0,1,32-32h64A8,8,0,0,1,240,56Z\"/>",
        Phone: "<path d=\"M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM80,32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z\"/>",
        ArrowClockwise: "<path d=\"M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1-5.66-13.66l17-17-10.55-9.65-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,1,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60l10.93,10L226.34,50.3A8,8,0,0,1,240,56Z\"/>",
        CheckCircle: "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z\"/>",
        Cross: "<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM181.66,170.34a8,8,0,0,1-11.32,11.32L128,139.31,85.66,181.66a8,8,0,0,1-11.32-11.32L116.69,128,74.34,85.66A8,8,0,0,1,85.66,74.34L128,116.69l42.34-42.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"/>",
        Package: "<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.35,44L178.57,92.29l-80.35-44Zm0,88L47.65,76,81.56,57.43l80.35,44Zm88,55.85h0l-80,43.79V133.83l32-17.51V152a8,8,0,0,0,16,0V107.56l32-17.51v85.76Z\"/>",
        Funnel: "<path d=\"M227.81,66.76l-.08.09L160,139.17v55.49A16,16,0,0,1,152.87,208l-32,21.34A16,16,0,0,1,96,216V139.17L28.27,66.85l-.08-.09A16,16,0,0,1,40,40H216a16,16,0,0,1,11.84,26.76Z\"/>",
        DotsThreeCircle: "<path d=\"M128,24A104,104,0,1,0,232,128,104.13,104.13,0,0,0,128,24ZM84,140a12,12,0,1,1,12-12A12,12,0,0,1,84,140Zm44,0a12,12,0,1,1,12-12A12,12,0,0,1,128,140Zm44,0a12,12,0,1,1,12-12A12,12,0,0,1,172,140Z\"/>",
    });

    function createIcon(name) {
        if (!Object.prototype.hasOwnProperty.call(ICONS, name)) return null;
        const icon = document.createElement('span');
        icon.className = 'tm-ds-icon';
        icon.setAttribute('data-tm-ds', '');
        icon.setAttribute('aria-hidden', 'true');
        icon.innerHTML = `<svg viewBox="0 0 256 256" focusable="false" xmlns="http://www.w3.org/2000/svg" fill="currentColor">${ICONS[name]}</svg>`;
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
