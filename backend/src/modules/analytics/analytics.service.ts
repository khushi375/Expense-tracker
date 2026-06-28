import ExpenseModel from '../expenses/expense.model.js';
import IncomeModel from '../income/income.model.js';
import BudgetModel from '../budgets/budget.model.js';
import mongoose from 'mongoose';

export class AnalyticsService {
  async getSummary(userId: string): Promise<any> {
    const userObjId = new mongoose.Types.ObjectId(userId);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // 1. Total Cumulative Income and Expenses (for Total Balance)
    const totalIncomeResult = await IncomeModel.aggregate([
      { $match: { user: userObjId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]).exec();

    const totalExpenseResult = await ExpenseModel.aggregate([
      { $match: { user: userObjId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]).exec();

    const cumulativeIncome = totalIncomeResult[0]?.total || 0;
    const cumulativeExpense = totalExpenseResult[0]?.total || 0;
    const totalBalance = cumulativeIncome - cumulativeExpense;

    // 2. Current Month Income & Expenses
    const monthIncomeResult = await IncomeModel.aggregate([
      { $match: { user: userObjId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]).exec();

    const monthExpenseResult = await ExpenseModel.aggregate([
      { $match: { user: userObjId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]).exec();

    const monthlyIncome = monthIncomeResult[0]?.total || 0;
    const monthlyExpense = monthExpenseResult[0]?.total || 0;
    const savings = monthlyIncome - monthlyExpense;
    const savingsRate = monthlyIncome > 0 ? (savings / monthlyIncome) * 100 : 0;

    // 3. Budgets & Remaining Limits
    const budgets = await BudgetModel.find({ user: userObjId }).exec();
    const overallBudget = budgets.find((b) => b.category === null);
    
    const overallLimit = overallBudget?.amount || 0;
    const remainingBudget = overallLimit > 0 ? Math.max(0, overallLimit - monthlyExpense) : 0;

    return {
      totalBalance,
      monthlyIncome,
      monthlyExpense,
      savings,
      savingsRate: Math.round(savingsRate * 10) / 10,
      overallLimit,
      remainingBudget,
      currency: budgets[0]?.currency || 'INR',
    };
  }

  async getInsights(userId: string): Promise<any> {
    const userObjId = new mongoose.Types.ObjectId(userId);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    
    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const insightsList: string[] = [];

    // 1. Month-over-Month Expense & Income Growth
    const curMonthExp = await ExpenseModel.aggregate([
      { $match: { user: userObjId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]).exec();

    const prevMonthExp = await ExpenseModel.aggregate([
      { $match: { user: userObjId, date: { $gte: startOfPrevMonth, $lte: endOfPrevMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]).exec();

    const curExpSum = curMonthExp[0]?.total || 0;
    const prevExpSum = prevMonthExp[0]?.total || 0;

    if (prevExpSum > 0) {
      const growth = ((curExpSum - prevExpSum) / prevExpSum) * 100;
      if (growth > 0) {
        insightsList.push(`You spent ${Math.round(growth)}% more than last month.`);
      } else {
        insightsList.push(`You spent ${Math.round(Math.abs(growth))}% less than last month! Great job.`);
      }
    }

    // 2. Largest Expense Category
    const categorySums = await ExpenseModel.aggregate([
      { $match: { user: userObjId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
      { $limit: 1 },
    ]).exec();

    if (categorySums.length > 0) {
      insightsList.push(`${categorySums[0]._id} is your largest expense category this month.`);
    }

    // 3. Highest Spending Weekday
    const weekdaySums = await ExpenseModel.aggregate([
      { $match: { user: userObjId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      {
        $group: {
          _id: { $dayOfWeek: '$date' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 1 },
    ]).exec();

    const weekdays = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    if (weekdaySums.length > 0) {
      const idx = weekdaySums[0]._id - 1; // Mongo $dayOfWeek is 1-indexed (Sunday = 1)
      insightsList.push(`${weekdays[idx]} is your highest spending day this week.`);
    }

    // 4. Most Used Payment Method
    const paymentMethods = await ExpenseModel.aggregate([
      { $match: { user: userObjId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: '$paymentMethod', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]).exec();

    if (paymentMethods.length > 0) {
      insightsList.push(`${paymentMethods[0]._id} is your most-used payment method.`);
    }

    // 5. Budget Overshoot Prediction
    const overallBudget = await BudgetModel.findOne({ user: userObjId, category: null }).exec();
    if (overallBudget && overallBudget.amount > 0) {
      const daysPassed = Math.max(1, now.getDate());
      const dailyAverage = curExpSum / daysPassed;
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

      if (dailyAverage > 0) {
        const predictedSpend = dailyAverage * daysInMonth;
        if (predictedSpend > overallBudget.amount) {
          const daysToExceed = Math.max(1, Math.round(overallBudget.amount / dailyAverage));
          insightsList.push(`Based on spending speed, you may exceed your overall budget in ${daysToExceed} days.`);
        } else {
          const projectedSavings = Math.round(overallBudget.amount - predictedSpend);
          insightsList.push(`You are on track! Projected to save ₹${projectedSavings} within your budget limit.`);
        }
      }
    }

    // Fallback if no transactions yet
    if (insightsList.length === 0) {
      insightsList.push('Welcome to insights! Log transactions to generate spending summaries.');
    }

    return {
      insights: insightsList,
      averageDailyExpense: Math.round((curExpSum / Math.max(1, now.getDate())) * 100) / 100,
      monthOverMonthGrowth: prevExpSum > 0 ? ((curExpSum - prevExpSum) / prevExpSum) * 100 : 0,
    };
  }

  async getCategoryTrends(userId: string): Promise<any[]> {
    const userObjId = new mongoose.Types.ObjectId(userId);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    return ExpenseModel.aggregate([
      { $match: { user: userObjId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: '$category', value: { $sum: '$amount' } } },
      { $project: { name: '$_id', value: 1, _id: 0 } },
    ]).exec();
  }

  async getMonthlyTrends(userId: string): Promise<any[]> {
    const userObjId = new mongoose.Types.ObjectId(userId);
    
    // Group expenses and incomes by month for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const expenseMonthly = await ExpenseModel.aggregate([
      { $match: { user: userObjId, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { month: { $month: '$date' }, year: { $year: '$date' } },
          total: { $sum: '$amount' },
        },
      },
    ]).exec();

    const incomeMonthly = await IncomeModel.aggregate([
      { $match: { user: userObjId, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { month: { $month: '$date' }, year: { $year: '$date' } },
          total: { $sum: '$amount' },
        },
      },
    ]).exec();

    // Map results together
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    const trendMap: { [key: string]: { month: string; income: number; expenses: number } } = {};

    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const m = d.getMonth() + 1; // 1-indexed
      const y = d.getFullYear();
      const key = `${m}-${y}`;
      trendMap[key] = {
        month: `${monthNames[m - 1]} ${y}`,
        income: 0,
        expenses: 0,
      };
    }

    expenseMonthly.forEach((item) => {
      const key = `${item._id.month}-${item._id.year}`;
      if (trendMap[key]) {
        trendMap[key].expenses = item.total;
      }
    });

    incomeMonthly.forEach((item) => {
      const key = `${item._id.month}-${item._id.year}`;
      if (trendMap[key]) {
        trendMap[key].income = item.total;
      }
    });

    return Object.values(trendMap).reverse();
  }
}

export default AnalyticsService;
