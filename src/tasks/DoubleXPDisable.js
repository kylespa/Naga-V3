const { ScheduledTask } = require('@sapphire/plugin-scheduled-tasks');
const axios = require('axios');

const GUILD_ID = '370708369951948800';
const ALERT_CHANNEL = '1146206785510834296'
const MIN = 15;
const MAX = 30;

export class DoubleXPDisable extends ScheduledTask {
    constructor(context, options) {
        super(context, {
            ...options,
            pattern: '0 0 * * 1' // Every Monday at midnight UTC
        });
    };

    async changeMultiplier(guild) {
        await axios.patch(`https://api.tatsu.gg/v2/guilds/${guild}/reward-settings`, {
            'score': {
                min: MIN,
                max: MAX
            }
        },
        {
            headers: {
                'Authorization': process.env.TATSU,
                'Content-Type': 'application/json',
            },
        });
    };

    async sendAlert(channel) {
        channel.send('Disabled double XP');
    };

    async run() {
        let guild = this.container.client.guilds.cache.get(GUILD_ID);
        let channel = guild.channels.cache.get(ALERT_CHANNEL);
        await this.changeMultiplier(GUILD_ID).then(this.sendAlert(channel));
    };
}

module.exports = { DoubleXPDisable };