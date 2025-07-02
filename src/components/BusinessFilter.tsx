
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, Filter, X } from 'lucide-react';

interface BusinessFilterProps {
  onSearch: (query: string) => void;
  onIndustryFilter: (industry: string) => void;
  onLocationFilter: (location: string) => void;
  onClearFilters: () => void;
}

const BusinessFilter = ({ onSearch, onIndustryFilter, onLocationFilter, onClearFilters }: BusinessFilterProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hasFilters, setHasFilters] = useState(false);

  const industries = [
    'restaurant', 'retail', 'fitness', 'beauty', 'entertainment', 
    'healthcare', 'education', 'technology', 'other'
  ];

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch(query);
  };

  const handleIndustryChange = (industry: string) => {
    if (industry === 'all') {
      onIndustryFilter('');
      setHasFilters(false);
    } else {
      onIndustryFilter(industry);
      setHasFilters(true);
    }
  };

  const handleClearAll = () => {
    setSearchQuery('');
    setHasFilters(false);
    onClearFilters();
  };

  return (
    <div className="mb-8 space-y-4">
      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          placeholder="Search businesses..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filter by:</span>
        </div>
        
        <Select onValueChange={handleIndustryChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Industries" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Industries</SelectItem>
            {industries.map(industry => (
              <SelectItem key={industry} value={industry}>
                {industry.charAt(0).toUpperCase() + industry.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {(hasFilters || searchQuery) && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleClearAll}
            className="text-gray-600"
          >
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        )}
      </div>
    </div>
  );
};

export default BusinessFilter;
