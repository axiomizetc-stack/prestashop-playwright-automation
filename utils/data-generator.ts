export interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  birthday: string;
  gender: 'mr' | 'mrs';
  address: {
    alias: string;
    firstName: string;
    lastName: string;
    company: string;
    address1: string;
    address2: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
    useAsInvoice: boolean;
  };
}

export class DataGenerator {
  private static readonly FIRST_NAMES_MALE = [
    'James', 'John', 'Robert', 'Michael', 'David', 'William', 'Richard', 'Joseph', 'Thomas', 'Christopher',
    'Charles', 'Daniel', 'Matthew', 'Anthony', 'Mark', 'Donald', 'Steven', 'Paul', 'Andrew', 'Joshua'
  ];

  private static readonly FIRST_NAMES_FEMALE = [
    'Mary', 'Patricia', 'Jennifer', 'Linda', 'Elizabeth', 'Barbara', 'Susan', 'Jessica', 'Sarah', 'Karen',
    'Lisa', 'Nancy', 'Betty', 'Helen', 'Sandra', 'Donna', 'Carol', 'Ruth', 'Sharon', 'Michelle'
  ];

  private static readonly LAST_NAMES = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
    'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'
  ];

  private static readonly COMPANIES = [
    'Tech Solutions Inc', 'Digital Innovations LLC', 'Global Systems Corp', 'Future Technologies',
    'Advanced Solutions Group', 'Prime Consulting Services', 'Elite Business Solutions', 'Strategic Partners Ltd',
    'Dynamic Enterprises', 'Innovation Hub Inc', 'NextGen Solutions', 'Modern Tech Group'
  ];

  private static readonly STREETS = [
    'Main Street', 'Oak Avenue', 'Pine Street', 'Maple Drive', 'Cedar Lane', 'Elm Street', 'Park Avenue',
    'First Street', 'Washington Street', 'Lincoln Avenue', 'Jefferson Drive', 'Madison Street', 'Adams Avenue'
  ];

  private static readonly CITIES = [
    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego',
    'Dallas', 'San Jose', 'Austin', 'Jacksonville', 'Fort Worth', 'Columbus', 'Charlotte', 'Seattle'
  ];

  private static readonly STATES = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
    'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
    'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
    'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
    'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
    'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
    'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
    'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
    'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
    'West Virginia', 'Wisconsin', 'Wyoming'
  ];

  private static readonly APT_TYPES = [
    'Apt', 'Suite', 'Unit', 'Floor', 'Room'
  ];

  private static randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  private static randomNumber(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private static generateZipCode(): string {
    return String(this.randomNumber(10000, 99999));
  }

  private static generatePhoneNumber(): string {
    const area = this.randomNumber(200, 999);
    const exchange = this.randomNumber(200, 999);
    const number = this.randomNumber(1000, 9999);
    return `${area}-${exchange}-${number}`;
  }

  private static generateBirthday(): string {
    const year = this.randomNumber(1940, 2005);
    const month = this.randomNumber(1, 12);
    const day = this.randomNumber(1, 28); // Use 28 to avoid month/day validation issues
    return `${month.toString().padStart(2, '0')}/${day.toString().padStart(2, '0')}/${year}`;
  }

  /**
   * Generate fresh customer information for each test run
   */
  static generateCustomerInfo(): CustomerInfo {
    const gender = this.randomChoice(['mr', 'mrs'] as const);
    const firstName = gender === 'mr' 
      ? this.randomChoice(this.FIRST_NAMES_MALE)
      : this.randomChoice(this.FIRST_NAMES_FEMALE);
    const lastName = this.randomChoice(this.LAST_NAMES);
    const timestamp = Date.now();
    const streetNumber = this.randomNumber(1, 9999);
    const streetName = this.randomChoice(this.STREETS);
    
    return {
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${timestamp}@testmail.com`,
      password: 'TestPassword123!!',
      birthday: this.generateBirthday(),
      gender,
      address: {
        alias: `${firstName}'s Address`,
        firstName,
        lastName,
        company: this.randomChoice(this.COMPANIES),
        address1: `${streetNumber} ${streetName}`,
        address2: Math.random() > 0.3 ? `${this.randomChoice(this.APT_TYPES)} ${this.randomNumber(1, 999)}` : '',
        city: this.randomChoice(this.CITIES),
        state: this.randomChoice(this.STATES),
        postalCode: this.generateZipCode(),
        country: 'United States',
        phone: this.generatePhoneNumber(),
        useAsInvoice: true
      }
    };
  }

  /**
   * Generate multiple customer profiles
   */
  static generateMultipleCustomers(count: number = 3): CustomerInfo[] {
    return Array.from({ length: count }, () => this.generateCustomerInfo());
  }

  /**
   * Generate customer info with specific requirements
   */
  static generateCustomerWithOptions(options: {
    gender?: 'mr' | 'mrs';
    country?: string;
    includeCompany?: boolean;
    includeSecondaryAddress?: boolean;
  } = {}): CustomerInfo {
    const baseCustomer = this.generateCustomerInfo();

    if (options.gender) {
      baseCustomer.gender = options.gender;
      baseCustomer.firstName = options.gender === 'mr' 
        ? this.randomChoice(this.FIRST_NAMES_MALE)
        : this.randomChoice(this.FIRST_NAMES_FEMALE);
      baseCustomer.address.firstName = baseCustomer.firstName;
    }

    if (options.country) {
      baseCustomer.address.country = options.country;
    }

    if (options.includeCompany === false) {
      baseCustomer.address.company = '';
    }

    if (options.includeSecondaryAddress === false) {
      baseCustomer.address.address2 = '';
    }

    return baseCustomer;
  }

  /**
   * Log generated customer info for debugging
   */
  /**
   * Generate a simple version with minimal data (for quick tests)
   */
  static generateSimpleCustomer(): CustomerInfo {
    const timestamp = Date.now();
    return {
      firstName: 'Test',
      lastName: 'User',
      email: `test.user.${timestamp}@testmail.com`,
      password: 'TestPassword123!!',
      birthday: '01/15/1990',
      gender: 'mr',
      address: {
        alias: 'Test Address',
        firstName: 'Test',
        lastName: 'User',
        company: 'Test Company',
        address1: '123 Test Street',
        address2: 'Suite 100',
        city: 'New York',
        state: 'New York',
        postalCode: '10001',
        country: 'United States',
        phone: '555-123-4567',
        useAsInvoice: true
      }
    };
  }
}