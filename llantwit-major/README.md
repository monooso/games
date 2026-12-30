# Llantwit Major · Llanilltud Fawr

The static entry point is dist/index.html. Serve dist over HTTP with WebGL 2 enabled. No remote libraries are required at runtime.

## Wireframe view

The town uses a hidden-line renderer. The first pass writes terrain, roofs, walls and objects to the depth buffer only. The second draws selected white edges on black. Roof ridges, doorways, windows, kerbs, parking bays and a small stroke alphabet are defined independently of the triangles. Secondary strokes fade before the main outline. The two passes are batched into two draw calls. There are no texture, lighting or sky downloads during the walk.

The touchscreen uses the left pad to walk at up to 3 m/s and a swipe elsewhere to turn. The map opens eight starting positions. Keyboard shortcuts include M for the map, H for the overlay and R for the Square.

## Spatial model

One unit is one metre. X increases east, Z increases south and Y is elevation minus 43 metres. The local origin is 51.4080919° N, 3.4859641° W. Local planar map coordinates use 69,584 metres per degree longitude and 111,255 metres per degree latitude. SS9668 is sampled in British National Grid coordinates with a local affine transform. The 1 m terrain is smoothed to avoid abrupt movement. Scene details and building dimensions are interpretations, especially on the side streets. The scene does not represent a single historical date. Interiors, traffic and object placement are outside this version.

The client reads ground.bin (triangle layers in centimetres), heights.bin (millimetres) and town.json (plan data and the walking boundary). Hand-modelled buildings use local coordinate frames in world.js. walk.js contains camera controls, the map and eight starting poses. The building and street map data in town.json derive from © OpenStreetMap contributors under ODbL 1.0. See https://www.openstreetmap.org/copyright and https://opendatacommons.org/licenses/odbl/1-0/.

## Town Hall and upper Colhugh Street

The walk now extends from East Street down Colhugh Street past the side lane behind Island House. The two new map destinations are 6 (Town Hall car park) and 7 (Colhugh Street). The car park has a separate Town Hall apron, 48 public spaces and two chargers. Its outer boundary follows the local map and the open ground visible in the LiDAR. The extra buildings use local IDs −1 and −2. Their dimensions are estimates. Parked vehicles, the allocation of individual bays, light and charger positions, façades and paintwork are illustrative.

Sources used alongside the survey and OpenStreetMap include the following.

- [Vale of Glamorgan Council, May 2025, sections 2.1–2.3 and Appendix A](https://www.valeofglamorgan.gov.uk/Documents/_Committee%20Reports/Cabinet/2025/25-05-01/Asset-Transfers-Llantwit-Major-TC.pdf) for capacity, public toilets, charging points and extent.
- [Conservation area appraisal](https://www.valeofglamorgan.gov.uk/Documents/Living/Planning/Conservation/Appraisal-and-Management-Plans/Llantwit-Major-Conservation-Area-Appraisal-and-Management-Planr-2010.pdf#page=54) for narrow footways at the East Street junction and the flat-roofed toilet block.
- [See Around Britain](https://seearoundbritain.com/venues/llantwit-major-town-hall-open-daily-free-admission) and [Philip Halling, Geograph](https://www.geograph.org.uk/photo/6879497) for the Town Hall parking elevation.
- [Jaggery, Geograph](https://www.geograph.org.uk/photo/6321813) for the view downhill, speed hump, warning sign and street frontage.
- Esri World Imagery for visual comparison of the circulation aisles and junctions. No imagery or reference photographs are bundled.

## St Illtyd’s Court

Choose map point 8 or open the walk with #court to face the arched entrance from the parking aisle. From the Square, follow East Street to Colhugh Street and turn into the drive opposite Colhugh Close. The gate stands open in the model. The drive is mapped as private and the simulation does not indicate real-world access.

The exterior in dist/court.js uses the local axes of [the mapped footprint](https://www.openstreetmap.org/way/639195504). The drive and parking aisle follow ways 904029963 and 904029964. The main gable, lower wing and parallel roof spans were compared with the January 2022 surface survey. The boundary wall keeps the Court separate from the Town Hall car park.

Photographic references include [the stone frontage](https://www.onthemarket.com/details/13765537/), [the garden elevation](https://www.onthemarket.com/details/16316988/) and [the lower wing and glazed link](https://media.onthemarket.com/properties/15225854/1500447363/document-0.pdf). Window positions on less visible walls, roof junctions, paving, garden paths, parking bays and the gate design are approximate. No reference imagery is included.

## Rebuilding

The shipped data are already processed. For a fresh survey import work in tools/survey with Python, NumPy, SciPy, Shapely 2.2 and GDAL. Save the OpenStreetMap XML extract for -3.492,51.4045,-3.482,51.410 as ll.osm. Use the DataMapWales 2020–23 tile catalogue, tile SS9668, to obtain the DTM and DSM for 13 January 2022. Convert each original GeoTIFF to 1000 by 1000 single-band float32 raw little-endian files dtm.bin and dsm.bin with gdal_translate -of ENVI. Run python build.py there. Recheck all landmark coordinates and walking limits after a data update.

From the project root, node tools/geometry.mjs checks all eight starting points, mesh values, the original 199 m circuit and six routes covering the car park, Colhugh Street, St Illtyd’s Court and the west lane. It also checks the depth mask and stroke buffers. The textures, flags, lighting data and bake tool belong to the earlier shaded model. The wireframe version no longer uses them.

## Credits

Contains Welsh Government LiDAR data © Crown copyright, Open Government Licence v3.0. Architectural references include Cadw, the Vale of Glamorgan conservation area appraisal, Llantwit Major History Society and published street photographs. Textures from Poly Haven (CC0) are named in dist/textures. The sky is kloofendal_48d_partly_cloudy_puresky. Third-party notices for Three.js and flag-icons are in dist.
