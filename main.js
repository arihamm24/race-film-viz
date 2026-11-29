const width = 900;
const height = 700;

/** Preprocessing: Assuming I will have to work with both cleaned CSV files, 
 * I have two preprocessor functions for each file extracting necessary and overlapping information from each row .
 * I will cross reference productionCompany and companyName to visualize relevant data points.*/

function filmPreprocessor(row) {
    return {
        title: row['Title'],
        genre: row['Genre'], //encoded by color
        productionDate: row['Production Date'], //filter criteria
        productionCompany: row['Production Company'] //reference for geolocation
    };
}

function companyPreprocessor(row) {
    return {
        companyName: row['Name'], //must match productionCompany
        location: row['Location'] //state where production occurred!
    };
}

/** Setting Up the Map: Using the d3-geo module and the dataset linked in the ReadME and listed under files as NAME, I created a base map of
 * continental United States to include the movies in each state!
 */