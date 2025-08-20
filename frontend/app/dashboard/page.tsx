'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  CurrencyDollarIcon,
} from '@heroicons/react/24/outline';

interface DashboardData {
  upcomingDeliverables: any[];
  overdueDeliverables: any[];
  recentFilings: any[];
  budgetSummary: {
    total: number;
    spent: number;
    remaining: number;
    utilizationRate: number;
  };
  grants: any[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for demo
    const mockData: DashboardData = {
      upcomingDeliverables: [
        {
          id: 'del-q1-progress',
          title: 'Q1 2024 Progress Report',
          dueDate: '2024-04-15',
          grant: { name: 'ARP Broadband Expansion 2023' },
          status: 'DRAFT',
        },
        {
          id: 'del-april-financial',
          title: 'April 2024 Financial Report',
          dueDate: '2024-05-10',
          grant: { name: 'ARP Broadband Expansion 2023' },
          status: 'NOT_STARTED',
        },
      ],
      overdueDeliverables: [
        {
          id: 'del-march-evidence',
          title: 'March Evidence Submission',
          dueDate: '2024-04-01',
          grant: { name: 'ARP Broadband Expansion 2023' },
          status: 'IN_PROGRESS',
        },
      ],
      recentFilings: [
        {
          id: 'filing-q1-2024',
          title: 'Q1 2024 Quarterly Report',
          status: 'SUBMITTED',
          submittedDate: '2024-04-14',
          portal: 'grants.gov',
        },
      ],
      budgetSummary: {
        total: 10000000,
        spent: 2525000,
        remaining: 7475000,
        utilizationRate: 25.25,
      },
      grants: [
        {
          id: 'arp-broadband-2023',
          name: 'ARP Broadband Expansion 2023',
          agency: 'Department of Treasury',
          awardAmount: 10000000,
          status: 'active',
        },
      ],
    };

    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusBadge = (status: string) => {
    const badges = {
      DRAFT: 'badge-yellow',
      NOT_STARTED: 'badge-gray',
      IN_PROGRESS: 'badge-blue',
      COMPLETED: 'badge-green',
      SUBMITTED: 'badge-green',
      OVERDUE: 'badge-red',
    };
    return badges[status as keyof typeof badges] || 'badge-gray';
  };

  if (loading || !data) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-64 mb-8"></div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card h-24"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card h-64"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Overview of your grant compliance activities and upcoming deadlines.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ClockIcon className="h-8 w-8 text-yellow-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Upcoming Deliverables
                </dt>
                <dd className="text-2xl font-bold text-gray-900">
                  {data.upcomingDeliverables.length}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-8 w-8 text-red-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Overdue Items
                </dt>
                <dd className="text-2xl font-bold text-gray-900">
                  {data.overdueDeliverables.length}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-green-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Recent Submissions
                </dt>
                <dd className="text-2xl font-bold text-gray-900">
                  {data.recentFilings.length}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-blue-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Budget Utilization
                </dt>
                <dd className="text-2xl font-bold text-gray-900">
                  {data.budgetSummary.utilizationRate.toFixed(1)}%
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Upcoming Deliverables */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Upcoming Deliverables
            </h3>
            <Link
              href="/dashboard/requirements"
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {data.upcomingDeliverables.map((deliverable) => (
              <div
                key={deliverable.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {deliverable.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {deliverable.grant.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    Due: {new Date(deliverable.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <span className={`badge ${getStatusBadge(deliverable.status)}`}>
                  {deliverable.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Budget Summary */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Budget Overview
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm">
                <span>Total Budget</span>
                <span className="font-medium">
                  ${data.budgetSummary.total.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Spent</span>
                <span className="font-medium">
                  ${data.budgetSummary.spent.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Remaining</span>
                <span className="font-medium">
                  ${data.budgetSummary.remaining.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full"
                style={{ width: `${data.budgetSummary.utilizationRate}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500">
              {data.budgetSummary.utilizationRate.toFixed(1)}% of budget utilized
            </p>
          </div>
        </div>

        {/* Overdue Items */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Overdue Items
            </h3>
            <span className="badge-red">
              {data.overdueDeliverables.length} items
            </span>
          </div>
          <div className="space-y-3">
            {data.overdueDeliverables.map((deliverable) => (
              <div
                key={deliverable.id}
                className="flex items-center justify-between p-3 bg-red-50 rounded-lg"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {deliverable.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    Due: {new Date(deliverable.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <span className="badge-red">OVERDUE</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Filings */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Recent Submissions
            </h3>
            <Link
              href="/dashboard/filings"
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentFilings.map((filing) => (
              <div
                key={filing.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {filing.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    Submitted: {new Date(filing.submittedDate).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    Portal: {filing.portal}
                  </p>
                </div>
                <span className={`badge ${getStatusBadge(filing.status)}`}>
                  {filing.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}