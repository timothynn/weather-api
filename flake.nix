{
  description = "Cloud-Native Weather Data API";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs {
          inherit system;
          config.allowUnfreePredicate = pkg: builtins.elem (nixpkgs.lib.getName pkg) [
            "mongodb"
          ];
        };
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            nodejs_20
            npm-check-updates
            nodePackages.npm
            nodePackages.nodemon
            docker
            docker-compose
            mongodb
            azure-cli
            curl
            jq
          ];

          shellHook = ''
            echo "🌤️  Weather API Development Environment"
            echo "Node.js version: $(node --version)"
            echo "npm version: $(npm --version)"
            echo "Docker version: $(docker --version 2>/dev/null || echo 'Not available')"
            echo ""
            echo "Available Nix commands:"
            echo "  nix run .#dev         - Full development environment (with MongoDB)"
            echo "  nix run .#dev-simple  - Simple development server (no database)"
            echo "  nix run .#mongo       - Start standalone MongoDB server"
            echo "  nix run .#start       - Start production server"
            echo "  nix run .#test        - Run tests"
            echo ""
            echo "Available npm commands:"
            echo "  npm run dev           - Start development server"
            echo "  npm run build         - Build the application"
            echo "  npm test              - Run tests"
            echo "  docker-compose up     - Start MongoDB and app services"
            echo ""
          '';
        };

        packages.default = pkgs.stdenv.mkDerivation {
          pname = "weather-api";
          version = "1.0.0";
          src = ./.;
          
          buildInputs = with pkgs; [ nodejs_20 ];
          
          buildPhase = ''
            npm ci
            npm run build
          '';
          
          installPhase = ''
            mkdir -p $out
            cp -r . $out/
          '';
        };

        apps = {
          dev = flake-utils.lib.mkApp {
            drv = pkgs.writeShellScriptBin "dev" ''
              cd ${toString ./.}
              export PATH="${pkgs.nodejs_20}/bin:${pkgs.nodePackages.npm}/bin:${pkgs.nodePackages.nodemon}/bin:${pkgs.mongodb}/bin:$PATH"
              
              echo "🌤️  Starting Weather API Development Environment..."
              
              # Use a random port between 27100-27199 to avoid conflicts
              MONGO_PORT=$((27100 + $RANDOM % 100))
              
              # Create a temporary directory for MongoDB data
              MONGO_DATA_DIR=$(mktemp -d)
              trap "echo 'Cleaning up...'; kill $MONGO_PID 2>/dev/null; rm -rf $MONGO_DATA_DIR" EXIT
              
              echo "Starting MongoDB on localhost:$MONGO_PORT..."
              echo "MongoDB data directory: $MONGO_DATA_DIR"
              
              # Start MongoDB in the background
              mongod --dbpath "$MONGO_DATA_DIR" --port "$MONGO_PORT" --quiet &
              MONGO_PID=$!
              
              # Wait for MongoDB to be ready
              echo "Waiting for MongoDB to be ready..."
              timeout 30s bash -c "until mongosh --port $MONGO_PORT --eval \"db.runCommand({ping:1})\" >/dev/null 2>&1; do sleep 1; done"
              
              if [ $? -eq 0 ]; then
                echo "✅ MongoDB is ready!"
                echo "🚀 Starting development server..."
                
                # Update MongoDB URI to use the random port
                export MONGODB_URI="mongodb://localhost:$MONGO_PORT/weatherapi"
                echo "Using MongoDB URI: $MONGODB_URI"
                
                npm run dev
              else
                echo "❌ MongoDB failed to start within 30 seconds"
                kill $MONGO_PID 2>/dev/null
                exit 1
              fi
            '';
          };
          dev-simple = flake-utils.lib.mkApp {
            drv = pkgs.writeShellScriptBin "dev-simple" ''
              cd ${toString ./.}
              export PATH="${pkgs.nodejs_20}/bin:${pkgs.nodePackages.npm}/bin:${pkgs.nodePackages.nodemon}/bin:$PATH"
              
              echo "🌤️  Starting Weather API (Simple Mode - No Database)"
              echo "⚠️  Note: Database features will not work in this mode"
              echo ""
              
              # Temporarily modify the database connection to not exit on failure
              export MONGODB_URI="mongodb://localhost:27017/weatherapi"
              npm run dev
            '';
          };
          
          mongo = flake-utils.lib.mkApp {
            drv = pkgs.writeShellScriptBin "mongo-dev" ''
              export PATH="${pkgs.mongodb}/bin:$PATH"
              
              echo "🍃 Starting standalone MongoDB for development..."
              
              # Create a temporary directory for MongoDB data
              MONGO_DATA_DIR=$(mktemp -d)
              trap "echo 'Cleaning up MongoDB...'; kill $MONGO_PID 2>/dev/null; rm -rf $MONGO_DATA_DIR" EXIT
              
              echo "MongoDB data directory: $MONGO_DATA_DIR"
              echo "MongoDB will be available at: mongodb://localhost:27017"
              echo "Database name: weatherapi"
              echo ""
              echo "Press Ctrl+C to stop MongoDB"
              
              # Start MongoDB
              mongod --dbpath "$MONGO_DATA_DIR" --port 27017
            '';
          };
          
          start = flake-utils.lib.mkApp {
            drv = pkgs.writeShellScriptBin "start" ''
              cd ${toString ./.}
              export PATH="${pkgs.nodejs_20}/bin:${pkgs.nodePackages.npm}/bin:$PATH"
              npm start
            '';
          };
          
          test = flake-utils.lib.mkApp {
            drv = pkgs.writeShellScriptBin "test" ''
              cd ${toString ./.}
              export PATH="${pkgs.nodejs_20}/bin:${pkgs.nodePackages.npm}/bin:$PATH"
              npm test
            '';
          };
          
          default = flake-utils.lib.mkApp {
            drv = pkgs.writeShellScriptBin "weather-api" ''
              cd ${toString ./.}
              export PATH="${pkgs.nodejs_20}/bin:${pkgs.nodePackages.npm}/bin:$PATH"
              npm start
            '';
          };
        };
      });
}