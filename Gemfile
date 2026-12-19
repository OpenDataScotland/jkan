# frozen_string_literal: true

source "https://rubygems.org"

ruby file: ".ruby-version"

gem "jekyll", "~> 4.4"
gem "jekyll-sitemap"
gem "jekyll-redirect-from"

# Standard library gems that Jekyll 4.4 and Liquid 4 load without declaring.
# Listing them silences Ruby 3.4 warnings and keeps them available on Ruby 4.
gem "bigdecimal"
gem "logger"

group :development do
  gem "webrick", "~> 1.7"
end