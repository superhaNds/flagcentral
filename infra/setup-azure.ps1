<#
.SYNOPSIS
  One-time setup that lets GitHub Actions deploy to Azure without a password.

.DESCRIPTION
  Creates a resource group and an identity that only the main branch of your
  GitHub repository can use. The identity can only change that resource group.
  It is safe to run again.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File infra\setup-azure.ps1 -Repository YOUR-USERNAME/flagcentral
#>
param(
    [Parameter(Mandatory)]
    [ValidatePattern('^[\w.-]+/[\w.-]+$')]
    [string] $Repository,

    [string] $ResourceGroup = 'rg-flagcentral'
)

$ErrorActionPreference = 'Stop'
$identityName = 'id-flagcentral-github'
$regions = 'eastus2', 'centralus', 'westus2', 'eastasia'

# Azure closes some regions to new customers, so ask before creating anything.
function Test-Region([string] $Region) {
    $ErrorActionPreference = 'Continue'
    az deployment group validate `
        --resource-group $ResourceGroup `
        --template-file "$PSScriptRoot/main.bicep" `
        --parameters location=$Region `
        --output none 2>$null
    return $LASTEXITCODE -eq 0
}

function Assert-Success([string] $Step) {
    if ($LASTEXITCODE -ne 0) {
        throw "$Step failed. See the message above."
    }
}

if (-not (Get-Command az -ErrorAction SilentlyContinue)) {
    throw 'The Azure CLI is missing. Install it with: winget install Microsoft.AzureCLI'
}

$subscriptionId = az account show --query id --output tsv
Assert-Success 'Reading your Azure account (run "az login" first)'
$tenantId = az account show --query tenantId --output tsv
$subscriptionName = az account show --query name --output tsv

Write-Host "Subscription: $subscriptionName ($subscriptionId)"
$answer = Read-Host 'Set up flagcentral in this subscription? (y/n)'
if ($answer -ne 'y') {
    Write-Host 'Nothing was changed.'
    exit 0
}

# GitHub puts the owner and repository ids in the identity it presents to Azure.
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
$repo = Invoke-RestMethod "https://api.github.com/repos/$Repository"
$subject = "repo:$($repo.owner.login)@$($repo.owner.id)/$($repo.name)@$($repo.id):ref:refs/heads/main"

Write-Host 'Turning on the Azure services the app needs. This can take a few minutes.'
foreach ($namespace in 'Microsoft.Web', 'Microsoft.ManagedIdentity') {
    az provider register --namespace $namespace --wait --output none
    Assert-Success "Registering $namespace"
}

Write-Host 'Creating the resource group.'
$groupExists = az group exists --name $ResourceGroup
Assert-Success 'Looking for the resource group'
if ($groupExists -ne 'true') {
    az group create --name $ResourceGroup --location $regions[0] --output none
    Assert-Success 'Creating the resource group'
}

Write-Host 'Looking for a region that accepts the app.'
$location = $null
foreach ($region in $regions) {
    if (Test-Region $region) {
        $location = $region
        break
    }
    Write-Host "  $region did not accept it."
}
if (-not $location) {
    throw "No region accepted the app. To see why, run: az deployment group validate --resource-group $ResourceGroup --template-file infra/main.bicep"
}
Write-Host "Using $location."

Write-Host 'Creating the identity.'
az identity create --name $identityName --resource-group $ResourceGroup --location $location --output none
Assert-Success 'Creating the identity'
$clientId = az identity show --name $identityName --resource-group $ResourceGroup --query clientId --output tsv
Assert-Success 'Reading the identity'
$principalId = az identity show --name $identityName --resource-group $ResourceGroup --query principalId --output tsv
Assert-Success 'Reading the identity'

az identity federated-credential create `
    --name github-main `
    --identity-name $identityName `
    --resource-group $ResourceGroup `
    --issuer https://token.actions.githubusercontent.com `
    --subject $subject `
    --audiences api://AzureADTokenExchange `
    --output none
Assert-Success 'Linking the identity to GitHub'

az role assignment create `
    --assignee-object-id $principalId `
    --assignee-principal-type ServicePrincipal `
    --role Contributor `
    --scope "/subscriptions/$subscriptionId/resourceGroups/$ResourceGroup" `
    --output none
Assert-Success 'Giving the identity access to the resource group'

# These are identifiers, not secrets.
$variables = [ordered]@{
    AZURE_CLIENT_ID       = $clientId
    AZURE_TENANT_ID       = $tenantId
    AZURE_SUBSCRIPTION_ID = $subscriptionId
    AZURE_RESOURCE_GROUP  = $ResourceGroup
    AZURE_LOCATION        = $location
}

Write-Host ''
Write-Host 'Azure is ready. Add these five repository variables here:'
Write-Host "https://github.com/$Repository/settings/variables/actions"
Write-Host ''
foreach ($entry in $variables.GetEnumerator()) {
    Write-Host ('{0,-22} {1}' -f $entry.Key, $entry.Value)
}
