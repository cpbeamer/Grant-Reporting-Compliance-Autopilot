'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusIcon, EyeIcon } from '@heroicons/react/24/outline';

interface Grant {
  id: string;
  name: string;
  agency: string;
  awardAmount: number;
  status: string;
  startDate: string;
  endDate: string;
  _count: {
    requirements: number;
    deliverables: number;
    evidences: number;
  };
}

export default function GrantsPage() {
  const [grants, setGrants] = useState<Grant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for demo
    const mockGrants: Grant[] = [
      {
        id: 'arp-broadband-2023',
        name: 'ARP Broadband Expansion 2023',
        agency: 'Department of Treasury',
        awardAmount: 10000000,
        status: 'active',
        startDate: '2023-01-01',
        endDate: '2024-12-31',
        _count: {
          requirements: 4,
          deliverables: 3,
          evidences: 2,
        },
      },
    ];

    setTimeout(() => {
      setGrants(mockGrants);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusBadge = (status: string) => {
    const badges = {
      active: 'badge-green',
      completed: 'badge-blue',
      suspended: 'badge-yellow',
      terminated: 'badge-red',
    };
    return badges[status as keyof typeof badges] || 'badge-gray';
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-64 mb-8"></div>
        <div className="card h-64"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Grants</h1>
          <p className="mt-2 text-gray-600">
            Manage your grant portfolio and track compliance status.
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button className="btn-primary">
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Grant
          </button>
        </div>
      </div>

      <div className="card">
        <div className="overflow-hidden">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Agency
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Award Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Activity
                </th>
                <th className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {grants.map((grant) => (
                <tr key={grant.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {grant.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        ID: {grant.id}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {grant.agency}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${grant.awardAmount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>
                      {new Date(grant.startDate).toLocaleDateString()} -{' '}
                      {new Date(grant.endDate).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`badge ${getStatusBadge(grant.status)}`}>
                      {grant.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="space-y-1">
                      <div>{grant._count.requirements} requirements</div>
                      <div>{grant._count.deliverables} deliverables</div>
                      <div>{grant._count.evidences} evidence items</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                      href={`/dashboard/grants/${grant.id}`}
                      className="text-primary-600 hover:text-primary-900"
                    >
                      <EyeIcon className="h-5 w-5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {grants.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500">
            No grants found. Add your first grant to get started.
          </div>
        </div>
      )}
    </div>
  );
}