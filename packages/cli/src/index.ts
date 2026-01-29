import { Command } from 'commander';
import { createNewProject } from './commands/new.js';
import pc from 'picocolors';

const program = new Command();

program
  .name('mako')
  .description('Mako CMS CLI - Blueprint Orchestrator')
  .version('0.0.1');

program
  .command('new')
  .description('Create a new Mako project')
  .argument('[name]', 'Project name')
  .action(async (name) => {
    try {
      await createNewProject(name);
    } catch (error) {
      console.error(pc.red('\nError creating project:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

program
  .command('dev')
  .description('Start development server with route watching')
  .action(async () => {
    try {
      const { startDev } = await import('./commands/dev.js');
      await startDev();
    } catch (error) {
      console.error(pc.red('\nError starting dev server:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

program
  .command('build')
  .description('Build project for production')
  .action(async () => {
    try {
      const { startBuild } = await import('./commands/build.js');
      await startBuild();
    } catch (error) {
      console.error(pc.red('\nError during build:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

program.parse();
