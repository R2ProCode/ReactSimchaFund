using Microsoft.AspNetCore.Mvc;
using ReactSimchaFund.Data;

namespace ReactSimchaFund.Web.Controllers;

[ApiController]
[Route("api/dashboard")]
public class DashboardController : ControllerBase
{
    private readonly IConfiguration _configuration;

    public DashboardController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [HttpGet]
    public IActionResult Get()
    {
        var connection = _configuration.GetConnectionString("ConStr");
        var people = new ContributorsRepository(connection).GetContributors();
        var simchas = new SimchasRepository(connection).GetSimchas();
        return Ok(new
        {
            totalBalance = people.Sum(c => c.Balance),
            contributorCount = people.Count,
            totalContributed = simchas.Sum(s => s.TotalContributed),
            upcoming = simchas.Where(s => s.SimchaDate.Date >= DateTime.Today)
                .OrderBy(s => s.SimchaDate).Take(5),
            activity = new DashboardRepository(connection).GetRecentActivity()
        });
    }
}
