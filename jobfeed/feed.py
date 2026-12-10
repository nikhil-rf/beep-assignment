"""Tiny job feed for freshers. Read data/jobs.json, clean it, and filter it."""
import json, re
from urllib.parse import urlparse

CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "gurgaon": "Gurugram",
    "delhi": "New Delhi",
    "navi mumbai": "Mumbai",
}


def load(path="data/jobs.json"):
    with open(path) as f:
        return json.load(f)


def normalize_city(city):
    c = city.strip().lower()
    return CITY_ALIASES.get(c, c.title())


def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    e = experience.lower()
    if "fresher" in e or "intern" in e:
        return 0
    nums = [int(n) for n in re.findall(r"\d+", e)]
    return min(nums) if nums else None


def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    y = min_years(job["experience"])
    return y is not None and y <= 1


def _canonical_url(url):
    p = urlparse(url)
    return f"{p.scheme}://{p.netloc}{p.path}"


def _job_key(job):
    return (
        job["company"].lower(),
        job["title"].lower(),
        normalize_city(job["city"]).lower(),
        _canonical_url(job.get("url", "")),
    )


def dedupe(jobs):
    """Remove the same post listed twice (same company + title + city + url)."""
    seen, out = set(), []
    for j in jobs:
        k = _job_key(j)
        if k not in seen:
            seen.add(k)
            out.append(j)
    return out


def _with_city(job):
    return dict(job, city=normalize_city(job["city"]))


def fresher_feed(jobs):
    return [_with_city(j) for j in dedupe(jobs) if is_fresher(j)]


def search(jobs, city=None, role_contains=None, fresher_only=True):
    items = fresher_feed(jobs) if fresher_only else [_with_city(j) for j in dedupe(jobs)]
    if city:
        want = normalize_city(city)
        items = [j for j in items if j["city"] == want]
    if role_contains:
        q = role_contains.lower()
        items = [j for j in items if q in j["title"].lower()]
    return sorted(items, key=lambda j: j["posted_on"], reverse=True)
