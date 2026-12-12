# Mapping Productions of African-American Films in the US from 1909 - 1930

## Data Cleaning/Filtering

- Though the original dataset contains 4 CSV files, I only used **companies.csv** and **films.csv** in my viz.
- To simplify the geovisualization, I changed the format of the *Location* column in **companies.csv** from City, State to State only to more neatly map to the GeoJSON file used for the map projection. I also discarded data points **without locations** (number) or **with non-US locations** (number).
- **companies.csv** included Latitude and Longitude Coordinates for each company, these were kept for all remaining companies after the initial cleaning
- In the **films.csv** file, I removed films **without production companies** OR **without production dates** OR **without genres**. In cases where multiple genres, companies, or dates were provided, I selected the first listed.
- In **films.csv** I also simplified MM/DD/YYYY formatted dates to be year only!
- Once both files were edited, I removed any films whose production companies had been removed and vice versa.

### In Excel

- I imported the modified **companies.csv** and **film.csv** files
- I wrote three XLOOKUP formulas in the **films** sheet. The variables *clean_company_names*, *company_states*, *latitude*, and *longitude* all reference the **companies** sheet
  - =XLOOKUP(CLEAN(**company named in film sheet**), clean_company_names, company_states,"-",0,1)
  - =XLOOKUP(CLEAN(**company named in film sheet**), clean_company_names, latitude,"-",0,1)
  - =XLOOKUP(CLEAN(**company named in film sheet**), clean_company_names, longitude,"-",0,1)
- These resulted in columns for:
  - Company Location (State)
  - Company Location Latitude
  - Company Location Longitude
- Finally, I created a third, empty sheet to transfer the columns I would need for this vis. Each row was one film with columns for
  - Title
  - Genre
  - Year
  - Company
  - State
  - Latitude
  - Longitude

After data cleaning, I was ultimately mapping 149 different produced between 1909-19 by 126 different companies in the United States. **This data is stored in the folder cleaned_data.**

Here are the first 3 rows of the table:

| Title                            | Genre  |  Year | Company                       | State  | Latitude | Longitude  |
|----------------------------------|--------|-------|-------------------------------|--------|----------|------------|
|Sam Langford-Jim Flynn Prize Fight|Newsreel|1910   |Western Film Production Company|Missouri| 39.101689|-94.5635557 |
|Birth Mark                        |Drama   |1911   |Foster Photoplay Company       |Illinois|42.0051785| -87.8276765|
|The Railroad Porter               |Drama   |1912   |Foster Photoplay Company       |Illinois|42.0051785|-87.8276765 |

To view the original dataset, see the folder named **posner_data**, or access the Zenodo link under Sources!

## How to Deploy

1. Make sure Python 3 is installed.
2. From the project root (the directory containing `index.html`), run the following in your terminal:

   python3 -m http.server 8000

3. Open [http://localhost:8000](http://localhost:8000) in your preferred browser.
4. Stop the server with `Ctrl+C` in the terminal when you're finished.

In the event of an error, please visit the live site for this visualization [at this link](https://arihamm24.github.io/race-film-viz/).

## Key Features

- **Map:** I used the d3-geo module and the GeoJSON dataset listed in sources to create the map that is the basis of this visualization. These films were largely produced by companies in the continental US, so those states are the features included in this map.
- **Stylized Filters:** I added Genre and Year filters to reveal where and when different genres of films were being produced. These filters were stylized to look like film reels!
- **Linked Component:**

## Sources

Posner, M., Berry, M., Cifor, M., Contreras, K., Girma, H., Lam, W., & Yoshioka, A. (2016). Race Film Database (Version 1.2) [Dataset]. Zenodo. [https://doi.org/10.5281/zenodo.160585](https://doi.org/10.5281/zenodo.160585)

US States Shapefile from the US Census Bureau. [Found here](https://www.census.gov/geographies/mapping-files/time-series/geo/carto-boundary-file.html)