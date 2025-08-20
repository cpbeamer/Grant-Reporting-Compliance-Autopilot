'use client';

import { useState, useEffect } from 'react';
import {
  ChartBarIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  PresentationChartLineIcon,
} from '@heroicons/react/24/outline';

interface Requirement {
  id: string;
  type: string;
  title: string;
  description: string;
  dueDate: string | null;
  recurrence: string | null;
  status: string;
  grant: {
    name: string;
  };
}

export default function RequirementsPage() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    // Mock data for demo
    const mockRequirements: Requirement[] = [
      {
        id: 'req-quarterly-progress',
        type: 'DELIVERABLE',
        title: 'Quarterly Progress Report',
        description: 'Submit quarterly narrative and financial progress reports',
        dueDate: null,
        recurrence: 'quarterly',
        status: 'PENDING',
        grant: { name: 'ARP Broadband Expansion 2023' },
      },
      {
        id: 'req-monthly-financial',
        type: 'DELIVERABLE',
        title: 'Monthly Financial Report',
        description: 'Submit monthly financial expenditure reports',
        dueDate: null,
        recurrence: 'monthly',
        status: 'PENDING',
        grant: { name: 'ARP Broadband Expansion 2023' },
      },
      {
        id: 'req-procurement-plan',
        type: 'DELIVERABLE',
        title: 'Procurement Plan',
        description: 'Submit detailed procurement and vendor selection plan',
        dueDate: '2024-03-31',
        recurrence: null,
        status: 'COMPLETED',
        grant: { name: 'ARP Broadband Expansion 2023' },
      },
      {
        id: 'req-admin-cap',
        type: 'BUDGET_RULE',
        title: 'Administrative Cost Cap',
        description: 'Administrative costs cannot exceed 10% of total award amount',
        dueDate: null,
        recurrence: null,
        status: 'PENDING',
        grant: { name: 'ARP Broadband Expansion 2023' },
      },
    ];

    setTimeout(() => {
      setRequirements(mockRequirements);
      setLoading(false);
    }, 1000);
  }, []);

  const getTypeIcon = (type: string) => {
    const icons = {
      DELIVERABLE: DocumentTextIcon,
      BUDGET_RULE: CurrencyDollarIcon,
      NARRATIVE: PresentationChartLineIcon,
      KPI_METRIC: ChartBarIcon,
    };
    return icons[type as keyof typeof icons] || DocumentTextIcon;
  };

  const getTypeColor = (type: string) => {
    const colors = {
      DELIVERABLE: 'text-blue-600',
      BUDGET_RULE: 'text-green-600',
      NARRATIVE: 'text-purple-600',
      KPI_METRIC: 'text-orange-600',
    };
    return colors[type as keyof typeof colors] || 'text-gray-600';
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      PENDING: 'badge-yellow',
      IN_PROGRESS: 'badge-blue',
      COMPLETED: 'badge-green',
      OVERDUE: 'badge-red',
    };
    return badges[status as keyof typeof badges] || 'badge-gray';
  };

  const filteredRequirements = requirements.filter(req => {
    if (filter === 'all') return true;
    return req.type === filter;
  });

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-64 mb-8"></div>
        <div className="grid grid-cols-1 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card h-32"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Requirements Graph</h1>
        <p className="mt-2 text-gray-600">
          Track all grant requirements, deliverables, and compliance obligations.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { key: 'all', label: 'All Requirements' },
              { key: 'DELIVERABLE', label: 'Deliverables' },
              { key: 'BUDGET_RULE', label: 'Budget Rules' },
              { key: 'NARRATIVE', label: 'Narratives' },
              { key: 'KPI_METRIC', label: 'KPI Metrics' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  filter === tab.key
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-4">
        {filteredRequirements.map((requirement) => {
          const IconComponent = getTypeIcon(requirement.type);
          const iconColor = getTypeColor(requirement.type);

          return (
            <div key={requirement.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-4">
                <div className={`flex-shrink-0 ${iconColor}`}>
                  <IconComponent className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">
                      {requirement.title}
                    </h3>
                    <span className={`badge ${getStatusBadge(requirement.status)}`}>
                      {requirement.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {requirement.description}
                  </p>
                  <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                    <span className="badge-gray">
                      {requirement.type.replace('_', ' ')}
                    </span>
                    <span>{requirement.grant.name}</span>
                    {requirement.dueDate && (
                      <span>Due: {new Date(requirement.dueDate).toLocaleDateString()}</span>
                    )}
                    {requirement.recurrence && (
                      <span>Recurrence: {requirement.recurrence}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredRequirements.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500">
            No requirements found for the selected filter.
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="card text-center">
          <div className="text-2xl font-bold text-blue-600">
            {requirements.filter(r => r.type === 'DELIVERABLE').length}
          </div>
          <div className="text-sm text-gray-600">Deliverables</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-green-600">
            {requirements.filter(r => r.type === 'BUDGET_RULE').length}
          </div>
          <div className="text-sm text-gray-600">Budget Rules</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-purple-600">
            {requirements.filter(r => r.type === 'NARRATIVE').length}
          </div>
          <div className="text-sm text-gray-600">Narratives</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-orange-600">
            {requirements.filter(r => r.type === 'KPI_METRIC').length}
          </div>
          <div className="text-sm text-gray-600">KPI Metrics</div>
        </div>
      </div>
    </div>
  );
}