--
-- PostgreSQL database dump
--

\restrict U6oF8dkSirLiHPf3odAOxXr8nrwXBa6vlaN4GfWXo7wG58lMeEnnQd6mkXtlnd9

-- Dumped from database version 15.18 (Homebrew)
-- Dumped by pg_dump version 15.18 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: validate_flight_scheduling_rules(); Type: FUNCTION; Schema: public; Owner: flyuser
--

CREATE FUNCTION public.validate_flight_scheduling_rules() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
    BEGIN
      IF NEW.arrival_time <= NEW.departure_time THEN
        RAISE EXCEPTION 'Arrival time must be after departure time!';
      END IF;

      IF NEW.from_city = NEW.to_city THEN
        RAISE EXCEPTION 'Departure and arrival cities cannot be the same!';
      END IF;

      IF EXISTS (
        SELECT 1
        FROM flights
        WHERE from_city = NEW.from_city
          AND DATE_TRUNC('hour', departure_time) = DATE_TRUNC('hour', NEW.departure_time)
          AND flight_id <> COALESCE(NEW.flight_id, -1)
      ) THEN
        RAISE EXCEPTION 'A flight already departs from this city at this hour!';
      END IF;

      IF EXISTS (
        SELECT 1
        FROM flights
        WHERE to_city = NEW.to_city
          AND DATE_TRUNC('hour', arrival_time) = DATE_TRUNC('hour', NEW.arrival_time)
          AND flight_id <> COALESCE(NEW.flight_id, -1)
      ) THEN
        RAISE EXCEPTION 'A flight already arrives at this city at this hour!';
      END IF;

      RETURN NEW;
    END;
    $$;


ALTER FUNCTION public.validate_flight_scheduling_rules() OWNER TO flyuser;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admins; Type: TABLE; Schema: public; Owner: flyuser
--

CREATE TABLE public.admins (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL
);


ALTER TABLE public.admins OWNER TO flyuser;

--
-- Name: admins_id_seq; Type: SEQUENCE; Schema: public; Owner: flyuser
--

CREATE SEQUENCE public.admins_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.admins_id_seq OWNER TO flyuser;

--
-- Name: admins_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: flyuser
--

ALTER SEQUENCE public.admins_id_seq OWNED BY public.admins.id;


--
-- Name: cities; Type: TABLE; Schema: public; Owner: flyuser
--

CREATE TABLE public.cities (
    city_id integer NOT NULL,
    city_name character varying(100) NOT NULL
);


ALTER TABLE public.cities OWNER TO flyuser;

--
-- Name: cities_city_id_seq; Type: SEQUENCE; Schema: public; Owner: flyuser
--

CREATE SEQUENCE public.cities_city_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.cities_city_id_seq OWNER TO flyuser;

--
-- Name: cities_city_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: flyuser
--

ALTER SEQUENCE public.cities_city_id_seq OWNED BY public.cities.city_id;


--
-- Name: flights; Type: TABLE; Schema: public; Owner: flyuser
--

CREATE TABLE public.flights (
    flight_id integer NOT NULL,
    from_city integer,
    to_city integer,
    departure_time timestamp without time zone NOT NULL,
    arrival_time timestamp without time zone NOT NULL,
    price numeric(10,2) NOT NULL,
    seats_total integer NOT NULL,
    seats_available integer NOT NULL,
    CONSTRAINT flights_arrival_after_departure_check CHECK ((arrival_time > departure_time))
);


ALTER TABLE public.flights OWNER TO flyuser;

--
-- Name: flights_flight_id_seq; Type: SEQUENCE; Schema: public; Owner: flyuser
--

CREATE SEQUENCE public.flights_flight_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.flights_flight_id_seq OWNER TO flyuser;

--
-- Name: flights_flight_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: flyuser
--

ALTER SEQUENCE public.flights_flight_id_seq OWNED BY public.flights.flight_id;


--
-- Name: tickets; Type: TABLE; Schema: public; Owner: flyuser
--

CREATE TABLE public.tickets (
    ticket_id integer NOT NULL,
    passenger_name character varying(100) NOT NULL,
    passenger_surname character varying(100) NOT NULL,
    passenger_email character varying(100) NOT NULL,
    flight_id integer,
    seat_number character varying(10)
);


ALTER TABLE public.tickets OWNER TO flyuser;

--
-- Name: tickets_ticket_id_seq; Type: SEQUENCE; Schema: public; Owner: flyuser
--

CREATE SEQUENCE public.tickets_ticket_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.tickets_ticket_id_seq OWNER TO flyuser;

--
-- Name: tickets_ticket_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: flyuser
--

ALTER SEQUENCE public.tickets_ticket_id_seq OWNED BY public.tickets.ticket_id;


--
-- Name: admins id; Type: DEFAULT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.admins ALTER COLUMN id SET DEFAULT nextval('public.admins_id_seq'::regclass);


--
-- Name: cities city_id; Type: DEFAULT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.cities ALTER COLUMN city_id SET DEFAULT nextval('public.cities_city_id_seq'::regclass);


--
-- Name: flights flight_id; Type: DEFAULT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.flights ALTER COLUMN flight_id SET DEFAULT nextval('public.flights_flight_id_seq'::regclass);


--
-- Name: tickets ticket_id; Type: DEFAULT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.tickets ALTER COLUMN ticket_id SET DEFAULT nextval('public.tickets_ticket_id_seq'::regclass);


--
-- Data for Name: admins; Type: TABLE DATA; Schema: public; Owner: flyuser
--

COPY public.admins (id, username, password) FROM stdin;
1	admin	$2b$10$9NucplxJcczXArgA0Y8UlekPvSNF/Ip8Y8R81bI3oN7de.iYY4Yc2
\.


--
-- Data for Name: cities; Type: TABLE DATA; Schema: public; Owner: flyuser
--

COPY public.cities (city_id, city_name) FROM stdin;
1	Adana
2	Adıyaman
3	Afyonkarahisar
4	Ağrı
5	Amasya
6	Ankara
7	Antalya
8	Artvin
9	Aydın
10	Balıkesir
11	Bilecik
12	Bingöl
13	Bitlis
14	Bolu
15	Burdur
16	Bursa
17	Çanakkale
18	Çankırı
19	Çorum
20	Denizli
21	Diyarbakır
22	Edirne
23	Elazığ
24	Erzincan
25	Erzurum
26	Eskişehir
27	Gaziantep
28	Giresun
29	Gümüşhane
30	Hakkari
31	Hatay
32	Isparta
33	Mersin
34	İstanbul
35	İzmir
36	Kars
37	Kastamonu
38	Kayseri
39	Kırklareli
40	Kırşehir
41	Kocaeli
42	Konya
43	Kütahya
44	Malatya
45	Manisa
46	Kahramanmaraş
47	Mardin
48	Muğla
49	Muş
50	Nevşehir
51	Niğde
52	Ordu
53	Rize
54	Sakarya
55	Samsun
56	Siirt
57	Sinop
58	Sivas
59	Tekirdağ
60	Tokat
61	Trabzon
62	Tunceli
63	Şanlıurfa
64	Uşak
65	Van
66	Yozgat
67	Zonguldak
68	Aksaray
69	Bayburt
70	Karaman
71	Kırıkkale
72	Batman
73	Şırnak
74	Bartın
75	Ardahan
76	Iğdır
77	Yalova
78	Karabük
79	Kilis
80	Osmaniye
81	Düzce
\.


--
-- Data for Name: flights; Type: TABLE DATA; Schema: public; Owner: flyuser
--

COPY public.flights (flight_id, from_city, to_city, departure_time, arrival_time, price, seats_total, seats_available) FROM stdin;
44	34	35	2026-06-01 10:00:00	2026-06-01 11:00:00	400.00	200	200
45	34	55	2026-06-01 11:00:00	2026-06-01 12:30:00	520.00	160	160
46	34	61	2026-06-01 12:00:00	2026-06-01 13:45:00	580.00	140	140
47	6	34	2026-06-01 08:00:00	2026-06-01 09:15:00	450.00	180	180
48	6	35	2026-06-01 09:00:00	2026-06-01 10:30:00	480.00	170	170
49	6	7	2026-06-01 10:00:00	2026-06-01 11:45:00	550.00	160	160
50	6	55	2026-06-01 11:00:00	2026-06-01 12:45:00	500.00	155	155
51	6	61	2026-06-01 12:00:00	2026-06-01 14:00:00	530.00	145	145
52	35	34	2026-06-01 08:00:00	2026-06-01 09:00:00	400.00	200	200
53	35	6	2026-06-01 09:00:00	2026-06-01 10:30:00	480.00	170	170
54	35	7	2026-06-01 10:00:00	2026-06-01 11:30:00	350.00	190	190
55	35	55	2026-06-01 11:00:00	2026-06-01 13:00:00	510.00	155	155
56	35	61	2026-06-01 12:00:00	2026-06-01 14:15:00	540.00	145	145
57	7	34	2026-06-01 08:00:00	2026-06-01 09:30:00	600.00	150	150
58	7	6	2026-06-01 09:00:00	2026-06-01 10:45:00	550.00	160	160
59	7	35	2026-06-01 10:00:00	2026-06-01 11:30:00	350.00	190	190
60	7	55	2026-06-01 11:00:00	2026-06-01 13:15:00	520.00	155	155
61	7	61	2026-06-01 12:00:00	2026-06-01 14:30:00	480.00	145	145
62	55	34	2026-06-01 08:00:00	2026-06-01 09:30:00	520.00	160	160
63	55	6	2026-06-01 09:00:00	2026-06-01 10:45:00	500.00	155	155
64	55	35	2026-06-01 10:00:00	2026-06-01 11:30:00	510.00	155	155
65	55	7	2026-06-01 11:00:00	2026-06-01 13:15:00	520.00	155	155
66	55	61	2026-06-01 12:00:00	2026-06-01 13:30:00	300.00	140	140
67	61	34	2026-06-01 08:00:00	2026-06-01 09:45:00	580.00	140	140
68	61	6	2026-06-01 09:00:00	2026-06-01 11:00:00	530.00	145	145
69	61	35	2026-06-01 10:00:00	2026-06-01 11:45:00	540.00	145	145
70	61	7	2026-06-01 11:00:00	2026-06-01 13:30:00	480.00	145	145
71	61	55	2026-06-01 12:00:00	2026-06-01 13:30:00	300.00	140	140
72	34	6	2026-06-15 08:00:00	2026-06-15 09:15:00	470.00	180	180
73	34	7	2026-06-15 09:00:00	2026-06-15 10:30:00	620.00	150	150
74	34	35	2026-06-15 10:00:00	2026-06-15 11:00:00	420.00	200	200
75	34	55	2026-06-15 11:00:00	2026-06-15 12:30:00	540.00	160	160
76	34	61	2026-06-15 12:00:00	2026-06-15 13:45:00	600.00	140	140
77	6	34	2026-06-15 08:00:00	2026-06-15 09:15:00	470.00	180	180
126	55	61	2026-07-01 12:00:00	2026-07-01 13:30:00	320.00	140	140
127	61	34	2026-07-01 08:00:00	2026-07-01 09:45:00	620.00	140	140
128	61	6	2026-07-01 09:00:00	2026-07-01 11:00:00	560.00	145	145
129	61	35	2026-07-01 10:00:00	2026-07-01 11:45:00	570.00	145	145
130	61	7	2026-07-01 11:00:00	2026-07-01 13:30:00	510.00	145	145
131	61	55	2026-07-01 12:00:00	2026-07-01 13:30:00	320.00	140	140
78	6	35	2026-06-15 09:00:00	2026-06-15 10:30:00	500.00	170	170
79	6	7	2026-06-15 10:00:00	2026-06-15 11:45:00	570.00	160	160
80	6	55	2026-06-15 11:00:00	2026-06-15 12:45:00	510.00	155	155
81	6	61	2026-06-15 12:00:00	2026-06-15 14:00:00	540.00	145	145
43	34	7	2026-06-01 09:00:00	2026-06-01 10:30:00	600.00	150	145
82	35	34	2026-06-15 08:00:00	2026-06-15 09:00:00	420.00	200	200
83	35	6	2026-06-15 09:00:00	2026-06-15 10:30:00	500.00	170	170
84	35	7	2026-06-15 10:00:00	2026-06-15 11:30:00	370.00	190	190
85	35	55	2026-06-15 11:00:00	2026-06-15 13:00:00	520.00	155	155
86	35	61	2026-06-15 12:00:00	2026-06-15 14:15:00	550.00	145	145
87	7	34	2026-06-15 08:00:00	2026-06-15 09:30:00	620.00	150	150
88	7	6	2026-06-15 09:00:00	2026-06-15 10:45:00	570.00	160	160
89	7	35	2026-06-15 10:00:00	2026-06-15 11:30:00	370.00	190	190
90	7	55	2026-06-15 11:00:00	2026-06-15 13:15:00	530.00	155	155
91	7	61	2026-06-15 12:00:00	2026-06-15 14:30:00	490.00	145	145
92	55	34	2026-06-15 08:00:00	2026-06-15 09:30:00	540.00	160	160
93	55	6	2026-06-15 09:00:00	2026-06-15 10:45:00	510.00	155	155
94	55	35	2026-06-15 10:00:00	2026-06-15 11:30:00	520.00	155	155
95	55	7	2026-06-15 11:00:00	2026-06-15 13:15:00	530.00	155	155
96	55	61	2026-06-15 12:00:00	2026-06-15 13:30:00	310.00	140	140
97	61	34	2026-06-15 08:00:00	2026-06-15 09:45:00	600.00	140	140
98	61	6	2026-06-15 09:00:00	2026-06-15 11:00:00	540.00	145	145
99	61	35	2026-06-15 10:00:00	2026-06-15 11:45:00	550.00	145	145
100	61	7	2026-06-15 11:00:00	2026-06-15 13:30:00	490.00	145	145
101	61	55	2026-06-15 12:00:00	2026-06-15 13:30:00	310.00	140	140
102	34	6	2026-07-01 08:00:00	2026-07-01 09:15:00	490.00	180	180
103	34	7	2026-07-01 09:00:00	2026-07-01 10:30:00	650.00	150	150
104	34	35	2026-07-01 10:00:00	2026-07-01 11:00:00	440.00	200	200
105	34	55	2026-07-01 11:00:00	2026-07-01 12:30:00	560.00	160	160
106	34	61	2026-07-01 12:00:00	2026-07-01 13:45:00	620.00	140	140
107	6	34	2026-07-01 08:00:00	2026-07-01 09:15:00	490.00	180	180
42	34	6	2026-06-01 08:00:00	2026-06-01 09:15:00	450.00	180	180
108	6	35	2026-07-01 09:00:00	2026-07-01 10:30:00	520.00	170	170
109	6	7	2026-07-01 10:00:00	2026-07-01 11:45:00	590.00	160	160
110	6	55	2026-07-01 11:00:00	2026-07-01 12:45:00	530.00	155	155
111	6	61	2026-07-01 12:00:00	2026-07-01 14:00:00	560.00	145	145
112	35	34	2026-07-01 08:00:00	2026-07-01 09:00:00	440.00	200	200
113	35	6	2026-07-01 09:00:00	2026-07-01 10:30:00	520.00	170	170
114	35	7	2026-07-01 10:00:00	2026-07-01 11:30:00	390.00	190	190
115	35	55	2026-07-01 11:00:00	2026-07-01 13:00:00	540.00	155	155
116	35	61	2026-07-01 12:00:00	2026-07-01 14:15:00	570.00	145	145
117	7	34	2026-07-01 08:00:00	2026-07-01 09:30:00	650.00	150	150
118	7	6	2026-07-01 09:00:00	2026-07-01 10:45:00	590.00	160	160
119	7	35	2026-07-01 10:00:00	2026-07-01 11:30:00	390.00	190	190
120	7	55	2026-07-01 11:00:00	2026-07-01 13:15:00	550.00	155	155
121	7	61	2026-07-01 12:00:00	2026-07-01 14:30:00	510.00	145	145
122	55	34	2026-07-01 08:00:00	2026-07-01 09:30:00	560.00	160	160
123	55	6	2026-07-01 09:00:00	2026-07-01 10:45:00	530.00	155	155
124	55	35	2026-07-01 10:00:00	2026-07-01 11:30:00	540.00	155	155
125	55	7	2026-07-01 11:00:00	2026-07-01 13:15:00	550.00	155	155
\.


--
-- Data for Name: tickets; Type: TABLE DATA; Schema: public; Owner: flyuser
--

COPY public.tickets (ticket_id, passenger_name, passenger_surname, passenger_email, flight_id, seat_number) FROM stdin;
12	Yusuf	Elmalı	yusuf@gmail.com	43	1A
13	John	Doe	john@gmail.com	43	1B
14	Bahriye	Gavaz	bahriye@gmail.com	43	1C
15	Semanur	Coşkun	sema@gmail.com	43	2A
16	Irmak	Özbay	ırmak@gmail.com	43	2B
\.


--
-- Name: admins_id_seq; Type: SEQUENCE SET; Schema: public; Owner: flyuser
--

SELECT pg_catalog.setval('public.admins_id_seq', 1, true);


--
-- Name: cities_city_id_seq; Type: SEQUENCE SET; Schema: public; Owner: flyuser
--

SELECT pg_catalog.setval('public.cities_city_id_seq', 81, true);


--
-- Name: flights_flight_id_seq; Type: SEQUENCE SET; Schema: public; Owner: flyuser
--

SELECT pg_catalog.setval('public.flights_flight_id_seq', 135, true);


--
-- Name: tickets_ticket_id_seq; Type: SEQUENCE SET; Schema: public; Owner: flyuser
--

SELECT pg_catalog.setval('public.tickets_ticket_id_seq', 16, true);


--
-- Name: admins admins_pkey; Type: CONSTRAINT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.admins
    ADD CONSTRAINT admins_pkey PRIMARY KEY (id);


--
-- Name: cities cities_pkey; Type: CONSTRAINT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_pkey PRIMARY KEY (city_id);


--
-- Name: flights flights_pkey; Type: CONSTRAINT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.flights
    ADD CONSTRAINT flights_pkey PRIMARY KEY (flight_id);


--
-- Name: tickets tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_pkey PRIMARY KEY (ticket_id);


--
-- Name: flights trg_validate_flight_scheduling_rules; Type: TRIGGER; Schema: public; Owner: flyuser
--

CREATE TRIGGER trg_validate_flight_scheduling_rules BEFORE INSERT OR UPDATE ON public.flights FOR EACH ROW EXECUTE FUNCTION public.validate_flight_scheduling_rules();


--
-- Name: flights flights_from_city_fkey; Type: FK CONSTRAINT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.flights
    ADD CONSTRAINT flights_from_city_fkey FOREIGN KEY (from_city) REFERENCES public.cities(city_id);


--
-- Name: flights flights_to_city_fkey; Type: FK CONSTRAINT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.flights
    ADD CONSTRAINT flights_to_city_fkey FOREIGN KEY (to_city) REFERENCES public.cities(city_id);


--
-- Name: tickets tickets_flight_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: flyuser
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_flight_id_fkey FOREIGN KEY (flight_id) REFERENCES public.flights(flight_id);


--
-- PostgreSQL database dump complete
--

\unrestrict U6oF8dkSirLiHPf3odAOxXr8nrwXBa6vlaN4GfWXo7wG58lMeEnnQd6mkXtlnd9

