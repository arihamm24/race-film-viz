const width = 900;
const height = 500;

/** Preprocessing: By cleaning and joining the data into a single table, I reduced the need for multiple preprocessors and complex filtering between files..*/

function filmPreprocessor(row) {
    return {
        title: row['Title'],
        genre: row['Genre'], //encoded by color
        productionYear: Number(row['Year']), //filter criteria
        productionCompany: row['Company'],
        state: row['State'],
        latitude: Number(row['Latitude']), //must match productionCompany
        longitude: Number(row['Longitude']) //state where production occurred!
    };
}

/** Setting Up the Map: Using the d3-geo module and the dataset linked in the ReadME and the us_states.geojson file, I created a base map of
 * continental United States to include the movies in each state!
 */

const svg = d3.select('svg');
const filters = d3.select("#filters");
const legend = d3.select("#legend");

const map = svg.append('g')
                .attr('id', 'map');

var projection;

d3.json("./us_states.geojson", function(error, states) {
    if (error) throw error;

    projection = d3.geoAlbersUsa().fitExtent([[10, 10], [width-50, height]], states);
    const path = d3.geoPath(projection);

    var statesPaths = map.append('g').attr("id", "states")

    statesPaths.selectAll('path')
        .data(states.features)
        .enter()
        .append("path")
        .attr("d", path)
        .attr('id', d => d.properties['NAME']) //i can check path ids against the company location data
        .attr("fill", "#ddd")
        .attr("stroke", "#fff");
    });

/** Mapping the Data */

//scaling latitude and longitude
var pointProjection;
var radius = 5;
var movies;
d3.csv('movie_dataset.csv', filmPreprocessor, function (error, dataset){
    if (error) throw error;

    movies = dataset;

    //cx and cy based on projection of coordinates for each film
    movies.forEach(movie => {
        var lat = movie.latitude;
        var long = movie.longitude;

        pointProjection = projection([long, lat]);

        movie.x = pointProjection[0];
        movie.y = pointProjection[1];
        
    });

    updateMap('all', 1909, 1915);
});

//Interactive Functions: Correspond to the decade and genre filters!
function categoriesChange() {
    var selectedGenre = d3.select("#genreSelect").node();
    var genreCategory = selectedGenre.options[selectedGenre.selectedIndex].value;

    var selectedYears = d3.select("#yearSelect").node();
    var yearCategory = selectedYears.options[selectedYears.selectedIndex].value;
    yearRange = yearCategory.split('-');
    minYear = Number(yearRange[0]);
    maxYear = Number(yearRange[1]);

    updateMap(genreCategory, minYear, maxYear);
}

function updateMap(genre, minYear, maxYear) {
    var filteredMovies;

    if (genre == 'all') {
        filteredMovies = movies.filter(d => d.productionYear >= minYear && d.productionYear <= maxYear);
    } else {
        filteredMovies = movies.filter(function (d) {
            if ((d.productionYear >= minYear && d.productionYear <= maxYear) && d.genre.toLowerCase() == genre) {
                return d;
            }
        });
    }

    map.selectAll('#bubbles').remove();
    var bubblesGroup = map.append('g').attr('id', 'bubbles');
    
    bubblesGroup.selectAll("circle")
        .data(filteredMovies)
        .enter()
        .append('circle')
        .attr("r", radius)
        .attr("cx", d => d.x)
        .attr("cy", d => d.y)
        .attr("class", d => d.genre.toLowerCase())
        .attr('style', 'stroke:black;');
}

