# swisseph3
Swiss Ephemeris 3, the new 2026 version

last update 7-dec-2026

Swiss Ephemeris (SE) is a software toolbox for programmers of astrological
software. It was developed by Dieter Koch and Alois Treindl at Astrodienst AG,
Zollikon/Zürich, Switzerland. Version 3 is based on JPL Ephemeris DE441.

# Download location of files

## Swiss Ephemeris 3 source code

In this public Github repository
https://github.com/aloistr/swisseph3

## Compressed ephemeris files (.se3)

Swiss Ephemeris 3 has a built-in ephemeris for 1200 CE to 2400 CE: the files
sepl_12.se3 and sepl_18.se3 are compiled into the library (unless it is built
with -DSE3_NOBUILTIN). For this time range no ephemeris files are needed.

For the complete time range of DE441, 13000 BCE to 17000 CE, install the 51
files sepl_*.se3 and seplm*.se3 from folder ephe
https://github.com/aloistr/swisseph3/tree/main/ephe

Each file covers 600 years and contains the planets, the Moon and the
asteroids Ceres, Pallas, Juno, Vesta, Chiron and Pholus. Folder ephe also
contains seasnam.txt (asteroid names).

The fixed stars (sefstars.txt) and the fictitious bodies (seorbel.txt)
are compiled into the library since release 3.02.00. The two files are in
folder ephe/optional; copy one into your ephemeris path only if you want
to change its data or add your own stars or bodies (a file in the
ephemeris path has priority over the built-in data).

## Swiss Ephemeris 3 documentation

In folder doc
https://github.com/aloistr/swisseph3/tree/main/doc

	swisseph3.htm, swisseph3.pdf	general documentation
	swephprg3.htm, swephprg3.pdf	programming interface

## Asteroid files for all numbered asteroids

Swiss Ephemeris 3 reads the same asteroid files (.se1) as Swiss Ephemeris 2.
Download them as described in the readme of the Swiss Ephemeris 2 repository
https://github.com/aloistr/swisseph

simplest from https://ephe.scryr.io/ephe , the web space provided by Phillip McCabe,
or from Alois' public Dropbox area

https://www.dropbox.com/scl/fo/y3naz62gy6f6qfrhquu7u/h?rlkey=ejltdhb262zglm7eo6yfj2940&dl=0

## Asteroid names, theme lists, discovery and naming notes

In folder asteroids
https://github.com/aloistr/swisseph3/tree/main/asteroids

asteroid_data.zip contains, for all named asteroids, the alphabetical
lists, 22 theme lists (mythology, orbits, people, places, nature), who
computed the ephemeris file and its years, and short notes on the discovery
and the naming of each asteroid, as used on www.astro.com. File formats and
licences: asteroids/README.md (the naming texts keep the licences of their
sources).

## JPL files

Swiss Ephemeris 3 can also use JPL ephemeris files, by default de441.eph
(size 2.6 Gb), to be downloaded directly from JPL:

- de441.eph [download de441.eph](https://ssd.jpl.nasa.gov/ftp/eph/planets/Linux/de441/linux_m13000p17000.441)

After download, the file linux_m13000p17000.441 must be renamed de441.eph.

	md5-key
	a7b2a5b8b2ebed52ea4da2304958053b  de441.eph

Other JPL files: see the readme of the Swiss Ephemeris 2 repository.

## Swiss Ephemeris 3 for Windows

In folder windows
https://github.com/aloistr/swisseph3/tree/main/windows

	swedll32.dll, swedll64.dll	DLLs (32 bit and 64 bit) with import libraries
	swetest.exe, swevents.exe	programs (64 bit)
	swewin32.exe	small Windows sample program (32 bit), source code in swewin/
	vb/	declarations of the DLL functions for Visual Basic and VBA (Excel)

The DLLs have the same names and export the same functions as the DLLs of
Swiss Ephemeris 2.10.04. See windows/readme.md.

## Program swetest for Linux

In folder bin
https://github.com/aloistr/swisseph3/tree/main/bin

	swetest		for Linux x86-64 (needs glibc 2.34 or newer)

## How to organize ephemeris files so that Swiss Ephemeris 3 finds them

Swiss Ephemeris looks for its data files in the directories of its ephemeris
path. The default (SE_EPHE_PATH in swephexp.h) is `.:/home/ephe/:ephe/` on
Linux and other Unix-like systems and `\sweph\ephe\` on Windows. Path elements
are separated by ; or : on Unix-like systems and by ; on Windows.

The programmer can set the path with swe_set_ephe_path(). The environment
variable SE_EPHE_PATH overrides both the default and the path given to
swe_set_ephe_path().

The files sepl*.se3 must be directly in one of the path elements.
Asteroid files must be in subdirectories astN like ast0, ast1, ...,
where N is the asteroid number divided by 1000, as for Swiss Ephemeris 2.

# Legal restrictions

Swiss Ephemeris is made available under a dual licensing system: GNU Affero
General Public License (AGPL) or Swiss Ephemeris Professional License.
Read LICENSE.

# Mailing list and feedback

All Swiss Ephemeris support is public, on the mailing list
https://groups.io/g/swisseph

Feedback: swisseph@groups.io
