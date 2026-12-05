package main

import (
	"fmt"
	"os"
	"github.com/spf13/cobra"
)

var rootCmd = &cobra.Command{
	Use:   "setupx",
	Short: "SetupX is a universal tool installer",
	Long:  `A fast and professional tool to install and configure software with one command.`,
}

var getCmd = &cobra.Command{
	Use:   "get [tool]",
	Short: "Install a tool",
	Aliases: []string{"g"},
	Args:  cobra.MinimumNArgs(1),
	Run: func(cmd *cobra.Command, args []string) {
		tool := args[0]
		fmt.Printf("\n🚀 SetupX (Go) is preparing to install: %s\n", tool)
		fmt.Println("Interactive version selection coming soon in the Go version!")
	},
}

func main() {
	rootCmd.AddCommand(getCmd)
	if err := rootCmd.Execute(); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}
