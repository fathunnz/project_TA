import { useEffect, useState } from 'react';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Sale, Product } from '../../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface ProductForecast {
  product: Product;
  salesHistory: number[];
  forecastedDemand: number;
  currentStock: number;
  reorderAlert: boolean;
}

export default function DemandForecasting() {
  const [forecasts, setForecasts] = useState<ProductForecast[]>([]);
  const [monthlyData, setMonthlyData] = useState<Array<{ month: string; sales: number; forecast: number }>>([]);

  useEffect(() => {
    fetchAndCalculateForecast();
  }, []);

  const fetchAndCalculateForecast = async () => {
    const { data: products } = await supabase.from('products').select('*');
    const { data: sales } = await supabase
      .from('sales')
      .select('*, product:products(*)')
      .order('sale_date', { ascending: false });

    if (!products || !sales) return;

    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const forecastData: ProductForecast[] = products.map((product) => {
      const productSales = sales.filter(s => s.product_id === product.id);

      const month1Sales = productSales
        .filter(s => {
          const date = new Date(s.sale_date);
          return date >= threeMonthsAgo && date < twoMonthsAgo;
        })
        .reduce((sum, s) => sum + s.quantity, 0);

      const month2Sales = productSales
        .filter(s => {
          const date = new Date(s.sale_date);
          return date >= twoMonthsAgo && date < oneMonthAgo;
        })
        .reduce((sum, s) => sum + s.quantity, 0);

      const month3Sales = productSales
        .filter(s => {
          const date = new Date(s.sale_date);
          return date >= oneMonthAgo && date < now;
        })
        .reduce((sum, s) => sum + s.quantity, 0);

      const salesHistory = [month1Sales, month2Sales, month3Sales];
      const forecastedDemand = Math.round((month1Sales + month2Sales + month3Sales) / 3);
      const reorderAlert = product.stock < forecastedDemand;

      return {
        product,
        salesHistory,
        forecastedDemand,
        currentStock: product.stock,
        reorderAlert
      };
    });

    setForecasts(forecastData);

    const totalSalesByMonth = sales.reduce((acc, sale) => {
      const date = new Date(sale.sale_date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      acc[monthKey] = (acc[monthKey] || 0) + sale.quantity;
      return acc;
    }, {} as Record<string, number>);

    const monthKeys = Object.keys(totalSalesByMonth).sort().slice(-6);
    const chartData = monthKeys.map((key, index) => {
      const [year, month] = key.split('-');
      const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('id-ID', { month: 'short' });

      let forecast = 0;
      if (index >= 2) {
        const prev3 = monthKeys.slice(Math.max(0, index - 3), index).map(k => totalSalesByMonth[k] || 0);
        forecast = Math.round(prev3.reduce((a, b) => a + b, 0) / prev3.length);
      }

      return {
        month: monthName,
        sales: totalSalesByMonth[key] || 0,
        forecast
      };
    });

    setMonthlyData(chartData);
  };

  const lowStockProducts = forecasts.filter(f => f.reorderAlert);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#5D4037]">AI Demand Forecasting</h2>
      <p className="text-gray-600">
        Using 3-month moving average algorithm to predict future stock requirements based on historical sales data.
      </p>

      {lowStockProducts.length > 0 && (
        <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-red-600" size={24} />
            <div>
              <h3 className="font-bold text-red-800 mb-2">Reorder Alert!</h3>
              <p className="text-red-700 text-sm mb-2">
                The following products have stock levels below forecasted demand:
              </p>
              <ul className="list-disc list-inside space-y-1">
                {lowStockProducts.map((f) => (
                  <li key={f.product.id} className="text-red-700 text-sm">
                    <span className="font-semibold">{f.product.name}</span> -
                    Current: {f.currentStock} units, Forecasted demand: {f.forecastedDemand} units
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold text-[#5D4037] mb-4">Sales & Forecast Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="sales" fill="#5D4037" name="Actual Sales" />
            <Bar dataKey="forecast" fill="#8D6E63" name="Forecasted Demand" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-[#5D4037] text-white">
            <tr>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-center">Month -3</th>
              <th className="px-4 py-3 text-center">Month -2</th>
              <th className="px-4 py-3 text-center">Month -1</th>
              <th className="px-4 py-3 text-center">Forecasted Demand</th>
              <th className="px-4 py-3 text-center">Current Stock</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {forecasts.map((forecast) => (
              <tr key={forecast.product.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={forecast.product.image_url || 'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg'}
                      alt={forecast.product.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div>
                      <p className="font-semibold text-[#5D4037]">{forecast.product.name}</p>
                      <p className="text-sm text-gray-500">{forecast.product.category}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">{forecast.salesHistory[0]}</td>
                <td className="px-4 py-3 text-center">{forecast.salesHistory[1]}</td>
                <td className="px-4 py-3 text-center">{forecast.salesHistory[2]}</td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <TrendingUp className="text-blue-600" size={16} />
                    <span className="font-bold text-blue-600">{forecast.forecastedDemand}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center font-semibold">
                  {forecast.currentStock}
                </td>
                <td className="px-4 py-3 text-center">
                  {forecast.reorderAlert ? (
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-semibold">
                      REORDER
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">
                      SUFFICIENT
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {forecasts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No forecasting data available. Add products and sales to generate forecasts.</p>
          </div>
        )}
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
        <h4 className="font-bold text-blue-800 mb-2">About 3-Month Moving Average</h4>
        <p className="text-blue-700 text-sm">
          The 3-month moving average algorithm calculates the average sales of each product over the last three months
          to predict future demand. This helps in maintaining optimal stock levels and preventing stockouts or overstocking.
          Products with current stock below the forecasted demand are flagged for reordering.
        </p>
      </div>
    </div>
  );
}
