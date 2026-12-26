-- Esquema que creó `synchronize` con TypeORM 0.2 (pg_dump de una base local).
CREATE TABLE public.brand (
    id SERIAL NOT NULL,
    name character varying(60) NOT NULL,
    "isSeed" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "UQ_5f468ae5696f07da025138e38f7" UNIQUE (name),
    CONSTRAINT "PK_a5d20765ddd942eb5de4eee2d7f" PRIMARY KEY (id)
);
CREATE TABLE public.category (
    id SERIAL NOT NULL,
    name character varying(60) NOT NULL,
    "isSeed" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "UQ_23c05c292c439d77b0de816b500" UNIQUE (name),
    CONSTRAINT "PK_9c4e4a89e3674fc9f382d733f03" PRIMARY KEY (id)
);
CREATE TABLE public.product (
    id SERIAL NOT NULL,
    name character varying(80) NOT NULL,
    price numeric(10,2) NOT NULL,
    stock integer NOT NULL,
    "brandId" integer NOT NULL,
    "categoryId" integer NOT NULL,
    "isSeed" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "PK_bebc9158e480b949565b4dc7a82" PRIMARY KEY (id)
);
ALTER TABLE ONLY public.product
    ADD CONSTRAINT "FK_bb7d3d9dc1fae40293795ae39d6" FOREIGN KEY ("brandId") REFERENCES public.brand(id) ON DELETE RESTRICT;
ALTER TABLE ONLY public.product
    ADD CONSTRAINT "FK_ff0c0301a95e517153df97f6812" FOREIGN KEY ("categoryId") REFERENCES public.category(id) ON DELETE RESTRICT;
CREATE TABLE public.typeorm_metadata (
    type character varying NOT NULL,
    database character varying,
    schema character varying,
    "table" character varying,
    name character varying,
    value text
);
