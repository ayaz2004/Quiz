-- CreateTable
CREATE TABLE "campus_places" (
    "campus_place_id" SERIAL NOT NULL,
    "campus" VARCHAR(20) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "category" VARCHAR(30) NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "note" VARCHAR(300),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campus_places_pkey" PRIMARY KEY ("campus_place_id")
);

-- CreateIndex
CREATE INDEX "campus_places_campus_idx" ON "campus_places"("campus");

-- CreateIndex
CREATE UNIQUE INDEX "campus_places_campus_name_key" ON "campus_places"("campus", "name");

-- Starting places on the JMI campus, from OpenStreetMap (© OpenStreetMap
-- contributors, ODbL). More are added from the admin dashboard.
INSERT INTO "campus_places" ("campus", "name", "aliases", "category", "lat", "lng", "updated_at") VALUES
    ('jmi', 'Department of Economics', ARRAY[]::TEXT[], 'academic', 28.562177, 77.280976, CURRENT_TIMESTAMP),
    ('jmi', 'Department of English', ARRAY[]::TEXT[], 'academic', 28.560317, 77.282157, CURRENT_TIMESTAMP),
    ('jmi', 'Department of Geography', ARRAY[]::TEXT[], 'academic', 28.561827, 77.281514, CURRENT_TIMESTAMP),
    ('jmi', 'Faculty of Architecture & Ekistics', ARRAY['Architecture'], 'academic', 28.559274, 77.279563, CURRENT_TIMESTAMP),
    ('jmi', 'FET Auditorium', ARRAY['Engineering auditorium'], 'hall', 28.559801, 77.279639, CURRENT_TIMESTAMP),
    ('jmi', 'M.A. Ansari Auditorium', ARRAY['Ansari Auditorium', 'MA Ansari'], 'hall', 28.56044, 77.283517, CURRENT_TIMESTAMP),
    ('jmi', 'Indian Bank', ARRAY['Bank', 'ATM'], 'bank', 28.561299, 77.279675, CURRENT_TIMESTAMP),
    ('jmi', 'Dastarkhan Canteen', ARRAY['Canteen', 'Dastarkhwan'], 'food', 28.562807, 77.281411, CURRENT_TIMESTAMP),
    ('jmi', 'Engineering Canteen', ARRAY['FET canteen'], 'food', 28.559781, 77.278274, CURRENT_TIMESTAMP),
    ('jmi', 'FET Library', ARRAY['Engineering library'], 'library', 28.559393, 77.278709, CURRENT_TIMESTAMP),
    ('jmi', 'Reading Hall', ARRAY[]::TEXT[], 'library', 28.561522, 77.281943, CURRENT_TIMESTAMP),
    ('jmi', 'Dr. Zakir Husain Library', ARRAY['Central Library', 'Zakir Hussain Library', 'ZHL'], 'library', 28.562594, 77.281506, CURRENT_TIMESTAMP),
    ('jmi', 'Jamia Masjid', ARRAY['Masjid', 'Mosque'], 'prayer', 28.562528, 77.282726, CURRENT_TIMESTAMP),
    ('jmi', 'Dean Students'' Welfare', ARRAY['DSW'], 'office', 28.559948, 77.283649, CURRENT_TIMESTAMP),
    ('jmi', 'Jamia Community Centre', ARRAY[]::TEXT[], 'other', 28.558336, 77.288423, CURRENT_TIMESTAMP),
    ('jmi', 'Teachers'' Quarters, C Block', ARRAY[]::TEXT[], 'residence', 28.564478, 77.281214, CURRENT_TIMESTAMP),
    ('jmi', 'Mujeeb Bagh', ARRAY[]::TEXT[], 'residence', 28.557031, 77.290396, CURRENT_TIMESTAMP),
    ('jmi', 'New Boys'' Hostel', ARRAY['Hostel'], 'residence', 28.565785, 77.281262, CURRENT_TIMESTAMP),
    ('jmi', 'Provost Office, Boys'' Halls of Residence', ARRAY['Provost', 'Hostel office'], 'residence', 28.560562, 77.280124, CURRENT_TIMESTAMP),
    ('jmi', 'Jamia School Ground', ARRAY[]::TEXT[], 'sports', 28.563805, 77.28354, CURRENT_TIMESTAMP),
    ('jmi', 'Basketball Court', ARRAY[]::TEXT[], 'sports', 28.561399, 77.278446, CURRENT_TIMESTAMP),
    ('jmi', 'University Sports Complex', ARRAY['Sports complex', 'Stadium'], 'sports', 28.562506, 77.279072, CURRENT_TIMESTAMP),
    ('jmi', 'Polytechnic Ground', ARRAY[]::TEXT[], 'sports', 28.563036, 77.280952, CURRENT_TIMESTAMP),
    ('jmi', 'Department Lawn', ARRAY[]::TEXT[], 'sports', 28.561404, 77.281483, CURRENT_TIMESTAMP)
ON CONFLICT ("campus", "name") DO NOTHING;
