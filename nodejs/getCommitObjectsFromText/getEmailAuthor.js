"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearRenameCache = clearRenameCache;
exports.default = getEmailAuthor;
const getInfoFromEmail_1 = __importDefault(require("./getInfoFromEmail"));
const getCountryByTimeZone_1 = __importDefault(require("./getCountryByTimeZone"));
const cacheByAuthorId = new Map();
const cacheByAuthor = new Map();
const cacheByEmail = new Map();
const cacheByAuthorEmail = new Map();
const cacheForCompany = new Map();
const cacheForCountry = new Map();
function clearRenameCache() {
    cacheByAuthorId.clear();
    cacheByAuthor.clear();
    cacheByEmail.clear();
    cacheByAuthorEmail.clear();
    cacheForCompany.clear();
    cacheForCountry.clear();
}
function getAuthorIdByName(name) {
    return name.toLowerCase().replace(/[\s\t.\-_]+/gm, '');
}
function getFormattedName(name) {
    return name
        .replace(/[.\-_]+/gm, ' ')
        .replace(/([a-z])([A-Z])/gm, '$1 $2')
        .trim();
}
function getEmailAuthor(parts, timezone) {
    let author = parts[1] || '';
    let email = parts[2] || '';
    // Company, domain, device
    const key = `${author}>${email}`;
    let data = cacheForCompany.get(key);
    if (!data) {
        data = (0, getInfoFromEmail_1.default)(author, email);
        cacheForCompany.set(key, data);
    }
    const { company, domain, device, emailType, } = data;
    // Country
    const countryKey = `${author}>${timezone}`;
    let country = cacheForCountry.get(countryKey);
    if (!country) {
        country = (0, getCountryByTimeZone_1.default)(timezone, domain, author);
        cacheForCountry.set(key, data);
    }
    const authorEmail = cacheByAuthorEmail.get(key);
    if (authorEmail) {
        author = authorEmail.author;
        email = authorEmail.email;
    }
    else {
        // Author, email
        const authorId = getAuthorIdByName(author);
        const authorById = cacheByAuthorId.get(authorId);
        if (authorId && authorById && authorById !== author) {
            // console.log(`PARSE WARNING: Rename "${author}" to "${authorById}"`);
            cacheByAuthorId.set(authorId, authorById);
            author = authorById;
        }
        const authorByEmail = cacheByEmail.get(email);
        if (email && authorByEmail && authorByEmail !== author) {
            // console.log(`PARSE WARNING: Rename "${author}" to "${authorByEmail}"`);
            cacheByEmail.set(email, authorByEmail);
            author = authorByEmail;
        }
        const emailByAuthor = cacheByAuthor.get(author);
        if (author && emailByAuthor && emailByAuthor !== email) {
            // console.log(`PARSE WARNING: Rename "${email}" to "${emailByAuthor}"`);
            cacheByAuthor.set(author, emailByAuthor);
            email = emailByAuthor;
        }
        const newAuthorId = getAuthorIdByName(author);
        author = getFormattedName(author);
        cacheByAuthorId.set(newAuthorId, author);
        cacheByEmail.set(email, author);
        cacheByAuthor.set(author, email);
        cacheByAuthorEmail.set(key, { author, email });
    }
    return {
        author,
        email: parts[2] || email,
        emailType,
        device,
        company,
        country,
    };
}
