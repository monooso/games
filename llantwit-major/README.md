# Llantwit Major · Llanilltud Fawr

The static entry point is dist/index.html. Serve dist over HTTP with WebGL 2 enabled. No remote libraries are required at runtime.

## Spatial model

One unit is one metre. X increases east, Z increases south and Y is elevation minus 43 metres. The local origin is 51.4080919° N, 3.4859641° W. Local planar map coordinates use 69,584 metres per degree longitude and 111,255 metres per degree latitude. SS9668 is sampled in British National Grid coordinates with a local affine transform. The 1 m terrain is smoothed to avoid abrupt movement. Scene details and building dimensions are interpretations, especially on the side streets. The scene does not represent a single historical date. Interiors, traffic and object placement are outside this version.

The client reads ground.bin (triangle layers in centimetres), heights.bin (millimetres) and town.json (plan data and the walking boundary). Hand-modelled buildings use local coordinate frames in world.js. walk.js contains camera controls, the map and five starting poses. The building and street map data in town.json derive from © OpenStreetMap contributors under ODbL 1.0. See https://www.openstreetmap.org/copyright and https://opendatacommons.org/licenses/odbl/1-0/.

## Rebuilding

The shipped data are already processed. For a fresh survey import work in tools/survey with Python, NumPy, SciPy, Shapely 2.2 and GDAL. Save the OpenStreetMap XML extract for -3.492,51.4045,-3.482,51.410 as ll.osm. Use the DataMapWales 2020–23 tile catalogue, tile SS9668, to obtain the DTM and DSM for 13 January 2022. Convert each original GeoTIFF to 1000 by 1000 single-band float32 raw little-endian files dtm.bin and dsm.bin with gdal_translate -of ENVI. Run python build.py there. Recheck all landmark coordinates and walking limits after a data update.

From the project root, node tools/geometry.mjs checks the five starting points, mesh values and 199 m circuit and writes mesh.bin. Rebuild ambient occlusion after geometry changes with g++ -O3 -fopenmp tools/bake.cpp -o bake and ./bake. The client falls back to unbaked lighting if the vertex count changes.

## Credits

Contains Welsh Government LiDAR data © Crown copyright, Open Government Licence v3.0. Architectural references include Cadw, the Vale of Glamorgan conservation area appraisal, Llantwit Major History Society and published street photographs. Textures from Poly Haven (CC0) are named in dist/textures. The sky is kloofendal_48d_partly_cloudy_puresky. Third-party notices for Three.js and flag-icons are in dist.
