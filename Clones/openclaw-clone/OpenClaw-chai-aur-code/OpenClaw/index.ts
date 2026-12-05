#!/usr/bin/env bun

import {Command} from "commander";


const program = new Command();


program.name('openclaw').description('openclaw cli v1').version('0.0.1');

program.command('wakeup').description('Show the banner and Pick cli or telegram').action(async funciton(){
    console.log('wakeup')
})