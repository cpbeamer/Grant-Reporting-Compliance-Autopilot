import Link from 'next/link';
import { CheckIcon, ClockIcon, DocumentTextIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const features = [
  {
    name: 'NOFO Parsing',
    description: 'Automatically extract requirements from grant documents using AI.',
    icon: DocumentTextIcon,
  },
  {
    name: 'Requirements Graph',
    description: 'Visualize deliverables, deadlines, and dependencies.',
    icon: ChartBarIcon,
  },
  {
    name: 'Automated Reporting',
    description: 'Generate compliance reports with ERP data integration.',
    icon: CheckIcon,
  },
  {
    name: 'Real-time Tracking',
    description: 'Never miss a deadline with automated calendar sync.',
    icon: ClockIcon,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Grant Reporting & Compliance{' '}
              <span className="text-primary-600">Autopilot</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Streamline federal grant reporting with AI-powered document parsing, 
              automated compliance tracking, and seamless submission workflows.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="/auth/login"
                className="btn-primary text-lg px-8 py-3"
              >
                Get Started
              </Link>
              <Link
                href="/dashboard"
                className="text-lg font-semibold leading-6 text-gray-900 hover:text-primary-600"
              >
                View Demo <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-gray-50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-primary-600">
              Comprehensive Solution
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need for grant compliance
            </p>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              From NOFO parsing to final submission, our platform handles the entire 
              grant reporting lifecycle with enterprise-grade security and audit trails.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-4">
              {features.map((feature) => (
                <div key={feature.name} className="flex flex-col">
                  <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-gray-900">
                    <feature.icon className="h-5 w-5 flex-none text-primary-600" aria-hidden="true" />
                    {feature.name}
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                    <p className="flex-auto">{feature.description}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-600">
        <div className="px-6 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to streamline your grant reporting?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-primary-100">
              Join organizations already using our platform to automate compliance 
              and never miss a deadline again.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="/auth/register"
                className="rounded-md bg-white px-8 py-3 text-lg font-semibold text-primary-600 shadow-sm hover:bg-primary-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Start Free Trial
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}