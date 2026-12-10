What broke: aliases looked up the raw string, so Bangalore missed Bengaluru. min_years used the last digit, so 0-2 yrs became 2 and dropped from the feed. Dedupe compared raw company/title/city and kept UTM copies.

Changed: lowercase before CITY_ALIASES; take min() of parsed years; one identity key (company, title, normalized city, URL path). search() reuses fresher_feed/dedupe and sorts by posted_on. GET /jobs in app.py maps city and q onto search.

Threw away: last-number years, case-sensitive keys, Flask (stdlib HTTP is enough).
