// Placeholder for future TypeScript migration of scraping functionality
// Currently, the CLI wraps the existing Python scripts

export { ScraperPlaceholder } from './scraper';

export class ScraperPlaceholder {
  // TODO: Migrate global_scraper.py functionality
  async scrapeBootstrapData() {
    throw new Error('Not implemented yet - use Python scripts via CLI');
  }

  // TODO: Migrate collector.py functionality  
  async collectGameweekData(gw: number) {
    throw new Error('Not implemented yet - use Python scripts via CLI');
  }

  // TODO: Migrate teams_scraper.py functionality
  async scrapeManagerData(managerId: number) {
    throw new Error('Not implemented yet - use Python scripts via CLI');
  }
}