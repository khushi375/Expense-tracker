import bcrypt from 'bcrypt';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import UserModel from '../modules/users/user.model.js';
import ExpenseModel from '../modules/expenses/expense.model.js';
import IncomeModel from '../modules/income/income.model.js';
import BudgetModel from '../modules/budgets/budget.model.js';
import GoalModel from '../modules/goals/goal.model.js';
import NotificationModel from '../modules/notifications/notification.model.js';
import { logger } from '../config/logger.js';

export const seedDemoData = async (): Promise<void> => {
  try {
    logger.info('Database seeding process: Demo Data');

    // 1. Create or retrieve Demo User
    const email = 'demo@expensetracker.pro';
    let demoUser = await UserModel.findOne({ email });

    const hashedPassword = await bcrypt.hash('demopro123', 10);

    if (demoUser) {
      demoUser.password = hashedPassword;
      await demoUser.save();
      logger.info('Demo user updated.');
    } else {
      demoUser = await UserModel.create({
        name: 'Guest Recruiter',
        email,
        password: hashedPassword,
        phone: '+91 98765 43210',
        currency: 'INR',
        theme: 'dark',
        notifications: { email: true, push: true, weeklyReports: true },
        isDemo: true,
      });
      logger.info('Demo user created.');
    }

    const userId = demoUser._id;

    // 2. Clear old data for Demo User
    await ExpenseModel.deleteMany({ user: userId });
    await IncomeModel.deleteMany({ user: userId });
    await BudgetModel.deleteMany({ user: userId });
    await GoalModel.deleteMany({ user: userId });
    await NotificationModel.deleteMany({ user: userId });

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Helper to get relative dates
    const getRelativeDate = (daysAgo: number, hours = 12): Date => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      d.setHours(hours, 0, 0, 0);
      return d;
    };

    // 3. Seed Income
    logger.info('Seeding Income records...');
    const incomes = [
      // Current Month
      { user: userId, amount: 95000, currency: 'INR', category: 'Salary', date: getRelativeDate(27), notes: 'Monthly corporate salary payout', isRecurring: true, recurringPeriod: 'MONTHLY' },
      { user: userId, amount: 18000, currency: 'INR', category: 'Freelance', date: getRelativeDate(15), notes: 'SaaS UI redesign contract milestone', isRecurring: false },
      { user: userId, amount: 4500, currency: 'INR', category: 'Investments', date: getRelativeDate(10), notes: 'Mutual fund quarterly dividend', isRecurring: false },
      
      // Last Month
      { user: userId, amount: 95000, currency: 'INR', category: 'Salary', date: getRelativeDate(57), notes: 'Monthly corporate salary payout', isRecurring: true, recurringPeriod: 'MONTHLY' },
      { user: userId, amount: 24000, currency: 'INR', category: 'Freelance', date: getRelativeDate(42), notes: 'Mobile app consultation project completion', isRecurring: false },
      
      // Month Before Last
      { user: userId, amount: 95000, currency: 'INR', category: 'Salary', date: getRelativeDate(87), notes: 'Monthly corporate salary payout', isRecurring: true, recurringPeriod: 'MONTHLY' },
    ];
    await IncomeModel.insertMany(incomes);

    // 4. Seed Expenses (spanning last 90 days for chart trends)
    logger.info('Seeding Expense records...');
    const expenses = [
      // Rent (Recurring)
      { user: userId, amount: 25000, currency: 'INR', category: 'Rent & Housing', date: getRelativeDate(26), paymentMethod: 'NET_BANKING', notes: 'Monthly apartment rent payment', isRecurring: true, recurringPeriod: 'MONTHLY' },
      { user: userId, amount: 25000, currency: 'INR', category: 'Rent & Housing', date: getRelativeDate(56), paymentMethod: 'NET_BANKING', notes: 'Monthly apartment rent payment', isRecurring: true, recurringPeriod: 'MONTHLY' },
      { user: userId, amount: 25000, currency: 'INR', category: 'Rent & Housing', date: getRelativeDate(86), paymentMethod: 'NET_BANKING', notes: 'Monthly apartment rent payment', isRecurring: true, recurringPeriod: 'MONTHLY' },

      // Food & Dining (Current Month)
      { user: userId, amount: 1200, currency: 'INR', category: 'Food & Dining', date: getRelativeDate(1), paymentMethod: 'UPI', notes: 'Dinner at Pizza Express', tags: ['dining-out', 'weekend'] },
      { user: userId, amount: 450, currency: 'INR', category: 'Food & Dining', date: getRelativeDate(3), paymentMethod: 'UPI', notes: 'Coffee and snacks at Starbucks', tags: ['coffee'] },
      { user: userId, amount: 3200, currency: 'INR', category: 'Food & Dining', date: getRelativeDate(7), paymentMethod: 'CARD', notes: 'Weekly grocery shopping at BigBasket', tags: ['groceries'] },
      { user: userId, amount: 800, currency: 'INR', category: 'Food & Dining', date: getRelativeDate(12), paymentMethod: 'UPI', notes: 'Swiggy delivery lunch', tags: ['delivery'] },
      { user: userId, amount: 2900, currency: 'INR', category: 'Food & Dining', date: getRelativeDate(18), paymentMethod: 'CARD', notes: 'Weekly grocery shopping at Nature Basket', tags: ['groceries'] },

      // Utilities
      { user: userId, amount: 3500, currency: 'INR', category: 'Utilities', date: getRelativeDate(5), paymentMethod: 'UPI', notes: 'Electricity Bill', isRecurring: true, recurringPeriod: 'MONTHLY' },
      { user: userId, amount: 999, currency: 'INR', category: 'Utilities', date: getRelativeDate(8), paymentMethod: 'UPI', notes: 'Jio Fiber Internet Bill', isRecurring: true, recurringPeriod: 'MONTHLY' },
      { user: userId, amount: 3200, currency: 'INR', category: 'Utilities', date: getRelativeDate(35), paymentMethod: 'UPI', notes: 'Electricity Bill' },
      { user: userId, amount: 999, currency: 'INR', category: 'Utilities', date: getRelativeDate(38), paymentMethod: 'UPI', notes: 'Jio Fiber Internet Bill' },

      // Transportation
      { user: userId, amount: 1500, currency: 'INR', category: 'Transportation', date: getRelativeDate(4), paymentMethod: 'UPI', notes: 'Uber cab ride to office', tags: ['cab', 'office'] },
      { user: userId, amount: 2500, currency: 'INR', category: 'Transportation', date: getRelativeDate(10), paymentMethod: 'UPI', notes: 'Fuel refuel for car', tags: ['petrol'] },
      { user: userId, amount: 1600, currency: 'INR', category: 'Transportation', date: getRelativeDate(16), paymentMethod: 'UPI', notes: 'Uber cab ride from airport' },

      // Shopping
      { user: userId, amount: 7500, currency: 'INR', category: 'Shopping', date: getRelativeDate(14), paymentMethod: 'CARD', notes: 'Zara autumn jacket', tags: ['clothes'] },
      { user: userId, amount: 2200, currency: 'INR', category: 'Shopping', date: getRelativeDate(20), paymentMethod: 'UPI', notes: 'Books purchase on Amazon', tags: ['reading'] },
      { user: userId, amount: 12000, currency: 'INR', category: 'Shopping', date: getRelativeDate(45), paymentMethod: 'CARD', notes: 'Nike running shoes' },

      // Entertainment
      { user: userId, amount: 499, currency: 'INR', category: 'Entertainment', date: getRelativeDate(2), paymentMethod: 'CARD', notes: 'Netflix Premium Subscription', isRecurring: true, recurringPeriod: 'MONTHLY' },
      { user: userId, amount: 950, currency: 'INR', category: 'Entertainment', date: getRelativeDate(9), paymentMethod: 'UPI', notes: 'Movie tickets (IMAX)', tags: ['weekend', 'cinema'] },
      { user: userId, amount: 499, currency: 'INR', category: 'Entertainment', date: getRelativeDate(32), paymentMethod: 'CARD', notes: 'Netflix Premium Subscription' },

      // Medical & Health
      { user: userId, amount: 1400, currency: 'INR', category: 'Medical & Health', date: getRelativeDate(11), paymentMethod: 'UPI', notes: 'Apollo pharmacy medicines' },
      
      // Travel & Vacation
      { user: userId, amount: 18500, currency: 'INR', category: 'Travel & Vacation', date: getRelativeDate(50), paymentMethod: 'CARD', notes: 'Weekend resort booking in Goa', tags: ['holiday'] },
    ];
    await ExpenseModel.insertMany(expenses);

    // 5. Seed Budgets
    logger.info('Seeding Budgets...');
    const budgets = [
      { user: userId, amount: 65000, currency: 'INR', category: null, period: 'MONTHLY', alertThreshold: 0.85 }, // Overall
      { user: userId, amount: 12000, currency: 'INR', category: 'Food & Dining', period: 'MONTHLY', alertThreshold: 0.8 },
      { user: userId, amount: 15000, currency: 'INR', category: 'Shopping', period: 'MONTHLY', alertThreshold: 0.8 },
      { user: userId, amount: 6000, currency: 'INR', category: 'Transportation', period: 'MONTHLY', alertThreshold: 0.75 },
    ];
    await BudgetModel.insertMany(budgets);

    // 6. Seed Goals
    logger.info('Seeding Goals...');
    const goals = [
      {
        user: userId,
        name: 'Buy Apple MacBook Pro 16"',
        targetAmount: 220000,
        currentAmount: 140000,
        currency: 'INR',
        deadline: new Date(currentYear, currentMonth + 4, 15),
        milestones: [
          { name: 'Initial downpayment save', amount: 50000, isCompleted: true },
          { name: 'Reach half target threshold', amount: 110000, isCompleted: true },
          { name: 'Final laptop purchase stash', amount: 220000, isCompleted: false },
        ],
      },
      {
        user: userId,
        name: 'Emergency Buffer Fund (6 Months)',
        targetAmount: 300000,
        currentAmount: 180000,
        currency: 'INR',
        deadline: new Date(currentYear, currentMonth + 8, 30),
        milestones: [
          { name: 'Save 1 Month expenses', amount: 50000, isCompleted: true },
          { name: 'Save 3 Months expenses', amount: 150000, isCompleted: true },
          { name: 'Save 6 Months expenses', amount: 300000, isCompleted: false },
        ],
      },
      {
        user: userId,
        name: 'Europe Summer Trip 2027',
        targetAmount: 250000,
        currentAmount: 25000,
        currency: 'INR',
        deadline: new Date(currentYear + 1, 5, 20),
        milestones: [
          { name: 'Flight bookings stash', amount: 80000, isCompleted: false },
          { name: 'Hotel bookings stash', amount: 100000, isCompleted: false },
          { name: 'Visa & Pocket money', amount: 250000, isCompleted: false },
        ],
      },
    ];
    await GoalModel.insertMany(goals);

    // 7. Seed Notifications
    logger.info('Seeding Notifications...');
    const notifications = [
      { user: userId, title: 'Welcome Guest Recruiter!', message: 'Explore the full dashboard, view custom math insights, or upload transaction receipts.', type: 'INFO', read: false },
      { user: userId, title: 'Budget Warning Triggered', message: 'Your Food & Dining expenses are currently at 88% of the monthly limit.', type: 'WARNING', read: false },
      { user: userId, title: 'Savings Milestone Achieved', message: 'Congratulations! You reached 50% target threshold for Buy Apple MacBook Pro.', type: 'SUCCESS', read: true },
    ];
    await NotificationModel.insertMany(notifications);

    logger.info('Database seeding complete: Demo Data successfully populated.');
  } catch (error: any) {
    logger.error(`Error during Demo Data seeding: ${error.message}`);
    throw error;
  }
};

const isRunDirectly = process.argv[1] && (
  process.argv[1].endsWith('demo.ts') || 
  process.argv[1].endsWith('demo.js')
);

if (isRunDirectly) {
  connectDatabase()
    .then(seedDemoData)
    .catch((err) => logger.error(`Direct run seeding error: ${err.message}`))
    .finally(disconnectDatabase);
}
