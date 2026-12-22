# MMM-KVV
<B>Station monitor</B> for the <B>Karlsruhe local transport (KVV)</B> bus, tram and train system.<P>

This module is an extension of the amazing [MagicMirror<sup>2</sup>](https://github.com/MichMich/MagicMirror) project by [MichMich](https://github.com/MichMich/) which has inspired me to share my coding skills with others as well. Check it out, you know you want to :). <P>

It's always nice to see mirrors using my work, so feel free to send me some screenshots of your implementations.<P>

Lastly, why not join in on our discussions at the official [MagicMirror<sup>2</sup> Forum](http://forum.magicmirror.builders/)?

## Screenshots

![German version](screenshots/screenshot_de.png)
![English version](screenshots/screenshot_en.png)

## Current version

v1.1.0

## Languages
As of version 1.0.0, MMM-KVV features language support for `German (de)` and `English (en)` mirrors.

## Prerequisite
A working installation of [MagicMirror<sup>2</sup>](https://github.com/MichMich/MagicMirror)
 
No npm packages are needed. The data comes from the KVV journey planner (`projekte.kvv-efa.de`), an unofficial interface which may change without notice.

## Installation
1. Navigate into your MagicMirror's `modules` folder.
2. Execute `git clone https://github.com/LordBritish12/MMM-KVV.git`.

## Module behavior
Please note that this module auto-creates a module header which displays the name of the chosen Karlsruhe local transport stop. It is therefore recommended not to add a 'header' entry to your config.js for this module.<P>
This module automatically disappears from your mirror as soon as a station has stopped offering connections at night. It reappears as soon as your chosen station is scheduled to be served again.<P>
This module has been programmed to allow for multiple instances. Simply add more MMM-KVV config entries to your config.js file to display multiple stations and configure them according to your needs.

## Configuration
Sample minimum configuration entry for your `~/MagicMirror/config/config.js`:

    ...
    
    {
        module: 'MMM-KVV',
        position: 'top_left',
        config: {
			stopID: '',		// Which stop would you like to have displayed?			
        }
    } 						// If this isn't your last module, add a comma after the bracket
    
    ...

Sample configuration entry for your `~/MagicMirror/config/config.js` with optional parameters:

    ...
    
    {
        module: 'MMM-KVV',
        position: 'top_left',
        config: {
			stopID: '',		// Which stop would you like to have displayed?
			maxConn: 6,		// How many connections would you like to see?
			lines: '',		// What lines are you interested in?
			direction: '',	// If you want to, you can limit the information to one of two directions
			labelRow: true, // Show or hide column headers
			presenceTimeout: 0	// Only with a PIR module: stop updating this long after the last motion (In milliseconds)
        }
    } 						// If this isn't your last module, add a comma after the bracket
    
    ...

## Figuring out the correct stopID
Open this address in your browser, with your stop instead of `Heidehof`:

    https://projekte.kvv-efa.de/sl3-alone/XSLT_STOPFINDER_REQUEST?outputFormat=JSON&locationServerActive=1&type_sf=any&anyObjFilter_sf=2&name_sf=Karlsruhe%20Heidehof

The `gid` in the answer (e.g. `de:08212:7009`) is the `stopID`. IDs of the old API (`de:8212:89`) still work.

## Config Options
| **Option** | **Default** | **Description** |
| :---: | :---: | --- |
| stopID | de:08212:89 | <BR>Which stop would you like to have displayed? <BR><EM> Default: Karlsruhe central station (tram stop)</EM><P> |
| maxConn<BR>`optional` | 8 | <BR> How many connections would you like to see? |
| lines<BR>`optional` |  | <BR> Only show connections for specific lines - use commas to choose multiple lines.<BR><EM> Example values: 'S1, 3'<BR><B>Note</B>: You <B>can</B> use spaces when setting this parameter in order to enhance legibility.</EM><P> |
| direction<BR>`optional` |  | <BR> There are really "two" stops to every stop, depending on what side of the street you're standing on. You can limit the presented information to one of those "two" stops.<BR> <EM>Possible values: 1 (outbound), 2 (return) - try which one is yours</EM><P> |
| labelRow<BR>`optional` | true | <BR> Show or hide column headers<BR> <EM>Possible values: true, false</EM><P> |
| reload<BR>`optional`  | 0 | <BR> How often should the KVV server be asked? (In milliseconds, at least 30000) In between the minutes are counted down locally.<BR><EM> Default: 0 = every 5 minutes, or every minute if there is presence detection (`presenceTimeout` is set or a PIR module sends `USER_PRESENCE`)</EM><P> |
| presenceTimeout<BR>`optional` | 0 | <BR> Stop asking the KVV server this long after the last `USER_PRESENCE` notification of a PIR module, e.g. MMM-Universal-Pir (in milliseconds). Use the time after which your display turns off. Data is loaded again as soon as somebody is back.<BR> <EM>Default: 0 = always update; `USER_PRESENCE: false` from a PIR module pauses the updates in any case</EM><P> |

## Licence
MIT License

Copyright (c) 2016 yo-less (https://github.com/yo-less/)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
