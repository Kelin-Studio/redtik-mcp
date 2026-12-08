# Third party notices

The tools in this folder are written from public specifications and the ideas below. No source from AGPL or
other copyleft ticketing projects (pretix, Hi.Events, Attendize, timegrid) was read or copied.

| Source | Licence | What we took |
|---|---|---|
| RFC 5545 (iCalendar) | IETF Trust, public specification | The whole ICS format in `src/ics.js`. |
| sebbo2002/ical-generator | MIT | The idea of building ICS from a plain event list; test cases for escaping. |
| adamgibbons/ics | ISC | Event field mapping and the text escaping rules. |
| schemaorg/schemaorg | Apache-2.0 | Property names for Event, Offer, Place, PostalAddress and Organization in `src/jsonld.js`. |
| google/schema-dts | Apache-2.0 | The idea of typed shapes for Event JSON-LD (JSDoc types in `src/jsonld.js`). |
| Google Search Central, Event structured data | Public documentation | Required and recommended Event properties checked in `src/jsonld.js` and `src/seo-check.js`. |
| soldair/node-qrcode | MIT | Optional dependency, loaded only if installed, to draw the QR image in `src/ticket-qr.js`. |

## Licence texts

### MIT (ical-generator, node-qrcode)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and
this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS
PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.

### ISC (ics)

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby
granted, provided that the above copyright notice and this permission notice appear in all copies. THE SOFTWARE IS
PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES.

### Apache-2.0 (schemaorg, schema-dts)

Licensed under the Apache License, Version 2.0. You may obtain a copy at https://www.apache.org/licenses/LICENSE-2.0.
Property names and type names from schema.org are used under that licence; we changed them into plain JavaScript
objects and added our own checks.

## What we changed

Everything here is rewritten in plain JavaScript modules with JSDoc types, no build step, no runtime dependencies,
and tests under `test/`. Run them with `node --test test/`.
