"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = getInfoFromNameAndEmail;
const Commit_1 = require("../Commit");
const getYearFromLogin_1 = __importDefault(require("./getYearFromLogin"));
const PUBLIC_SERVICES = [
    'icloud',
    'google',
    'inbox',
    'yahoo',
    'aol',
    'zoho',
    'outlook',
    'gmx',
    'tutanota',
    'vk',
    'ok',
    'ya',
    'yandex',
    'rambler',
    // 'com',
    'me',
    'qq',
    'bk',
    // 'dev',
    'list',
    // 'localhost',
];
const isPublicService = Object.fromEntries(Object.values(PUBLIC_SERVICES).map(key => [key.toUpperCase(), true]));
const isIP = /(\.local)|(localhost)|(([0-9]{1,3}([-_\.])[0-9]{1,3}([-_\.])[0-9]{1,3}([-_\.])[0-9]{1,3}))/i;
const isGitHub = /(github)|(gitlab)/i;
function getCompanyByName(author) {
    const tags = (author || '')
        .toUpperCase()
        .match(/(\[[^\]]+])/gim) || [];
    const companies = tags
        .map(v => v.replace(/([\[\]]+)/gim, '').trim().split(','))
        .flat(Infinity);
    return companies.length
        ? companies[0]
        : '';
}
function getInfoFromNameAndEmail(author, email) {
    const companyByAuthor = getCompanyByName(author);
    // alex1989@mail.ru
    const [login, server] = (email || '').split('@'); // alex1991, mail.ru
    const parts = (server || '').split('.'); // mail, ru
    const domain = parts[parts.length - 1]; // ru
    const companyByEmail = (parts[parts.length - 2] || '').toUpperCase(); // MAIL
    const isMailService = companyByEmail.indexOf('MAIL') !== -1 || isPublicService[companyByEmail];
    const device = (/(MACBOOK)|(-AIR)|(-IMAC)/gi).test(email || '')
        ? 'MacBook'
        : '';
    // getEmailType
    let emailType = Commit_1.EmailType.UNKNOWN;
    if (isMailService) {
        emailType = Commit_1.EmailType.MAIL;
    }
    else if (device) {
        emailType = Commit_1.EmailType.DEVICE;
    }
    else if (isIP.test(email || '')) {
        emailType = Commit_1.EmailType.NETWORK;
    }
    else if (isGitHub.test(server || '')) {
        emailType = Commit_1.EmailType.GITHUB;
    }
    else if (parts.length > 2) {
        emailType = Commit_1.EmailType.ACCOUNT;
    }
    else if (companyByEmail && parts.length == 2) {
        emailType = Commit_1.EmailType.COMPANY;
    }
    // getYearOfBirth
    const yearOfBirth = emailType === Commit_1.EmailType.MAIL
        ? (0, getYearFromLogin_1.default)(login)
        : 0;
    // getGithubLogin
    const githubLogin = emailType === Commit_1.EmailType.GITHUB
        ? login.split('+').pop() // 123456789+bakhirev
        : '';
    // getCompanyName
    let company = '';
    if (companyByAuthor) {
        company = companyByAuthor;
    }
    else if (emailType === Commit_1.EmailType.COMPANY || emailType === Commit_1.EmailType.ACCOUNT) {
        company = (/(dev)|(local)|(prod)/i).test(companyByEmail) || parts.length > 2
            ? ''
            : companyByEmail;
    }
    return { company, domain, device, emailType, yearOfBirth, githubLogin };
}
