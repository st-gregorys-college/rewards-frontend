//!  ----------------------------------------------------------------------------------------------
//!
//!  /app/globals.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ----------------------------------------------------------------------------------------------


let STUDENT_LIST = [];
let USER_PROFILE = null;

const GREENSTAMPS_POINT_THRESHOLD = 20;

let TOP_TEN_MODE = 'current';
let TOP_TEN_YEAR = 'all';

let TOP_TEN = { 
    current: {
        all: [],
        year7: [],
        year8: [],
        year9: [],
        year10: [],
        year11: [],
        year12: []
    },
    total: {
        all: [],
        year7: [],
        year8: [],
        year9: [],
        year10: [],
        year11: [],
        year12: []
    },
};

let HOUSE_TOTALS = {
    molloy: 0,
    laurentian: 0,
    donovan: 0,
    kilian: 0
};

let YEARGROUP_TOTALS = {
    year7: 0,
    year8: 0,
    year9: 0,
    year10: 0,
    year11: 0,
    year12: 0
};

const STAGE_TO_YEAR_GROUPS = {
    4: [7, 8],
    5: [9, 10],
    6: [11, 12]
};

const YEAR_TO_STAGE_GROUPS = {
    7: 4,
    8: 4,
    9: 5,
    10: 5,
    11: 6,
    12: 6
};