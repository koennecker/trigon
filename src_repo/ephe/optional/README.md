# Optional data files

Since release 3.02.00 the data of these two files are compiled into the
library. They are needed only if you want to change or add data:

- sefstars.txt  fixed stars
- seorbel.txt   orbital elements of fictitious bodies

To use your own version, copy the file into your ephemeris path (the
directory set with swe_set_ephe_path()) and edit it there. A file in the
ephemeris path has priority over the built-in data. Do not put the
unchanged files into the ephemeris path: the built-in data are the same.

A library built with -DSE3_NOBUILTIN has no built-in data; it needs
these files in the ephemeris path.

After a change of these files in the repository, 'make builtin'
regenerates sefstars_dat.c and seorbel_dat.c.
