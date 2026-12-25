const daysInMonth = 30;
const daysInWeek = 7;

class ApplicationConfig {
  config = {
    middleSalaryInMonth: 3000,
    workDays: [true, true, true, true, true, false, false],
  };

  workDaysInMonth = 22;

  constructor() {
    this.updateConfig(this.config);
  }

  updateConfig(config) {
    this.config = config;
    const workDays = this.config.workDays.filter(Boolean).length;
    this.workDaysInMonth = Math.ceil(daysInMonth / daysInWeek * workDays);
  }

  updateConfigProperty(property, value) {
    this.updateConfig({
      ...this.config,
      [property]: value,
    });
  }

  getMiddleSalaryInMonth() {
    return this.config.middleSalaryInMonth;
  }

  getMiddleSalaryInDay() {
    return this.getMiddleSalaryInMonth() / this.workDaysInMonth;
  }

  getMiddleVacationPayInDay() {
    return this.getMiddleSalaryInMonth() / daysInMonth;
  }
}

const applicationConfig = new ApplicationConfig();

module.exports = applicationConfig;
